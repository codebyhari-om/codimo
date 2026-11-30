"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq, ilike, or, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import db from "@/db/drizzle";
import { friendships, userProgress } from "@/db/schema";

const requireUser = async () => {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized.");
  return userId;
};

export const searchFriendUsers = async (query: string) => {
  const userId = await requireUser();
  const normalized = query.trim();
  if (normalized.length < 2) return [];

  return db.query.userProgress.findMany({
    where: and(
      ne(userProgress.userId, userId),
      or(ilike(userProgress.userName, `%${normalized}%`), ilike(userProgress.userHandle, `%${normalized}%`))
    ),
    columns: { userId: true, userName: true, userHandle: true, userImageSrc: true, points: true },
    limit: 20,
  });
};

export const getFriendshipData = async () => {
  const userId = await requireUser();
  const records = await db.query.friendships.findMany({
    where: or(eq(friendships.requesterId, userId), eq(friendships.receiverId, userId)),
  });

  const relatedIds = [...new Set(records.map((r) => r.requesterId === userId ? r.receiverId : r.requesterId))];
  if (!relatedIds.length) return { friends: [], incoming: [], outgoing: [] };

  const profiles = await db.query.userProgress.findMany({
    where: or(...relatedIds.map((id) => eq(userProgress.userId, id))),
    columns: { userId: true, userName: true, userHandle: true, userImageSrc: true, points: true },
  });
  const profileById = new Map(profiles.map((p) => [p.userId, p]));
  const friends = records.filter((r) => r.status === "ACCEPTED").map((r) => profileById.get(r.requesterId === userId ? r.receiverId : r.requesterId)).filter(Boolean);
  const incoming = records.filter((r) => r.status === "PENDING" && r.receiverId === userId).map((r) => ({ profile: profileById.get(r.requesterId), requestId: r.id })).filter((item) => item.profile);
  const outgoing = records.filter((r) => r.status === "PENDING" && r.requesterId === userId).map((r) => ({ profile: profileById.get(r.receiverId), requestId: r.id })).filter((item) => item.profile);
  return { friends, incoming, outgoing };
};

export const sendFriendRequest = async (targetUserId: string) => {
  const userId = await requireUser();
  if (userId === targetUserId) return { error: "You cannot add yourself." };

  const existing = await db.query.friendships.findFirst({
    where: or(
      and(eq(friendships.requesterId, userId), eq(friendships.receiverId, targetUserId)),
      and(eq(friendships.requesterId, targetUserId), eq(friendships.receiverId, userId))
    ),
  });
  if (existing) return { error: existing.status === "ACCEPTED" ? "Already friends." : "Request already exists." };

  const target = await db.query.userProgress.findFirst({ where: eq(userProgress.userId, targetUserId) });
  if (!target) return { error: "User not found." };

  await db.insert(friendships).values({ requesterId: userId, receiverId: targetUserId, status: "PENDING" });
  revalidatePath("/friends");
  return { success: true };
};

export const acceptFriendRequest = async (requestId: number) => {
  const userId = await requireUser();
  await db.update(friendships).set({ status: "ACCEPTED", updatedAt: new Date() })
    .where(and(eq(friendships.id, requestId), eq(friendships.receiverId, userId), eq(friendships.status, "PENDING")));
  revalidatePath("/friends");
  revalidatePath("/leaderboard");
  return { success: true };
};

export const rejectFriendRequest = async (requestId: number) => {
  const userId = await requireUser();
  await db.delete(friendships).where(and(eq(friendships.id, requestId), eq(friendships.receiverId, userId), eq(friendships.status, "PENDING")));
  revalidatePath("/friends");
  return { success: true };
};

export const cancelFriendRequest = async (requestId: number) => {
  const userId = await requireUser();
  await db.delete(friendships).where(and(eq(friendships.id, requestId), eq(friendships.requesterId, userId), eq(friendships.status, "PENDING")));
  revalidatePath("/friends");
  return { success: true };
};

export const removeFriend = async (friendUserId: string) => {
  const userId = await requireUser();
  await db.delete(friendships).where(and(
    or(and(eq(friendships.requesterId, userId), eq(friendships.receiverId, friendUserId)), and(eq(friendships.requesterId, friendUserId), eq(friendships.receiverId, userId))),
    eq(friendships.status, "ACCEPTED")
  ));
  revalidatePath("/friends");
  revalidatePath("/leaderboard");
  return { success: true };
};


export const getFriendsLeaderboard = async () => {
  await requireUser();
  return db.query.userProgress.findMany({
    columns: { userId: true, userName: true, userHandle: true, userImageSrc: true, points: true },
    orderBy: (progress, { desc }) => [desc(progress.points)],
    limit: 20,
  });
};
