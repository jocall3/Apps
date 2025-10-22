import { useEffect } from "react";
import { withRouter } from "react-router";

function ScrollToTop({ location, children }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);
  return children;
}

export default withRouter(ScrollToTop);
