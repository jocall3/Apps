import React from "react";

type PageProps = {
  title: string;
  children: React.ReactElement;
};
function Page({ title, children }: PageProps) {
  document.title = `${title} - Modern Treasury`;

  return children;
}

export default Page;
