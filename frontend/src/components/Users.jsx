import { Link } from "react-router-dom";

import Table from "react-bootstrap/Table";

const Users = ({ users }) => {
  return (
    <div>
      <h3>Users</h3>
      <Table striped>
        <tbody>
          <tr>
            <td></td>
            <td>
              <b>blogs created</b>
            </td>
          </tr>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <Link to={`/users/${user.id}`}>{user.name}</Link>
              </td>
              <td>{user.blogs.length}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default Users;
