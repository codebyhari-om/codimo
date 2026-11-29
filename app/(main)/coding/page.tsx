import { auth } from "@clerk/nextjs/server";

import { CodingPlayground } from "./playground";

const CodingPage = async () => {
  await auth.protect();

  return <CodingPlayground />;
};

export default CodingPage;
