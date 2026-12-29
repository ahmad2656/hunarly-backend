import NotFoundState from "../components/common/NotFoundState";

const NotFound = () => (
  <NotFoundState
    title="Page not found"
    text="This link doesn't lead anywhere. Let's get you back to the jobs picked for you."
    actionLabel="Go to For you"
    actionTo="/"
  />
);

export default NotFound;
