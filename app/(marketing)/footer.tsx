import { Button } from "@/components/ui/button";

const topics = ["Python Basics", "Variables", "Loops", "Functions", "Coding Challenges"];

export const Footer = () => {
  return (
    <div className="hidden h-20 w-full border-t-2 border-slate-200 p-2 lg:block">
      <div className="mx-auto flex h-full max-w-screen-lg items-center justify-evenly">
        {topics.map((topic) => (
          <Button key={topic} size="lg" variant="ghost" className="w-full cursor-default">
            {topic}
          </Button>
        ))}
      </div>
    </div>
  );
};
