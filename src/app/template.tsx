import { ViewTransition } from "react";

/*
 * A template is re-created on every navigation, so its content enters and
 * the previous page's content exits. React runs that inside a browser view
 * transition: the old page fades, the new one settles in (see `.page` in
 * globals.css). The first load is not a transition and renders at once.
 * Browsers without the View Transitions API simply swap the page.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
