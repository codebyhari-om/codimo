export type AvatarCustomization = {
  characterId: string;
  hair: string;
  eyes: string;
  outfit: string;
  accessory: string;
  colors: string;
  background: string;
};

export type AvatarAssetSlots = {
  baseModel: string;
  hairModels: Record<string, string>;
  outfitModels: Record<string, string>;
  accessoryModels: Record<string, string>;
  textureSets: Record<string, string>;
};

export const AVATAR_DEFAULTS: AvatarCustomization = {
  characterId: "aiko",
  hair: "Short",
  eyes: "Bright",
  outfit: "Hoodie",
  accessory: "Headphones",
  colors: "Violet",
  background: "Neon",
};

// Model files will be placed in public/avatars/models and referenced here.
// These are intentionally empty until the original Codimo models are created.
export const AVATAR_ASSET_SLOTS: AvatarAssetSlots = {
  baseModel: "",
  hairModels: {},
  outfitModels: {},
  accessoryModels: {},
  textureSets: {},
};

export const AVATAR_MODEL_DIRECTORY = "/avatars/models";
export const AVATAR_TEXTURE_DIRECTORY = "/avatars/textures";
