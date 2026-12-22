import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="page-head">
    <h1>Page not found</h1>
    <p>This link doesn't lead anywhere. Go back to the jobs picked for you.</p>
    <Link to="/" className="btn btn-primary" style={{ marginTop: 24 }}>
      Go to For you
    </Link>
  </section>
);

export default NotFound;
