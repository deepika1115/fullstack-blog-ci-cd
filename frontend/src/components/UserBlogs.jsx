import { ListGroup } from "react-bootstrap";

const UserBlogs = ({ user }) => {
  if (!user) {
    return null;
  }
  return (
    <div>
      <h2>{user.name}</h2>
      <br />
      <h4>added blogs</h4>
      <ListGroup as="ol" numbered>
        {user.blogs.map((b) => (
          <ListGroup.Item key={b.id}>{b.title}</ListGroup.Item>
        ))}
      </ListGroup>
    </div>
  );
};

export default UserBlogs;
