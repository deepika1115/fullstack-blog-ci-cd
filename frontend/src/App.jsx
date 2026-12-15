import { useEffect } from "react";
import { Link, Routes, Route, useMatch } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import { useNotify } from "./contexts/NotificationContext";
import UserContext from "./contexts/UserContext";
import BlogList from "./components/BlogList";
import Blog from "./components/Blog";
import LoginForm from "./components/LoginForm";
import Notification from "./components/Notification";
import Users from "./components/Users";
import UserBlogs from "./components/UserBlogs";
import blogService from "./services/blogs";
import userService from "./services/users";
import loginService from "./services/login";

import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";

import { Button } from "react-bootstrap";

const App = () => {
  const [user, dispatchUser] = useContext(UserContext);

  const notify = useNotify();

  const blogsResult = useQuery({
    queryKey: ["blogs"],
    queryFn: blogService.getAll,
  });

  const usersResult = useQuery({
    queryKey: ["users"],
    queryFn: userService.getAll,
  });

  const userMatch = useMatch("/users/:id");
  const blogMatch = useMatch("/blogs/:id");

  useEffect(() => {
    const loggedUser = window.localStorage.getItem("loggedUser");
    if (loggedUser) {
      const user = JSON.parse(loggedUser);
      blogService.setToken(user.token);
      dispatchUser({ type: "SET", payload: user });
    }
  }, []);

  if (blogsResult.isLoading || usersResult.isLoading) {
    return <div>loading data.....</div>;
  }

  const blogs = blogsResult.data;
  const users = usersResult.data;

  const usersWithBlogs = users.map((user) => {
    const userBlogs = blogs.filter((b) => b.user.id === user.id);
    return { ...user, blogs: userBlogs };
  });

  const userData = userMatch
    ? usersWithBlogs.find((u) => u.id === userMatch.params.id)
    : null;
  const blogData = blogMatch
    ? blogs.find((b) => b.id === blogMatch.params.id)
    : null;

  const loginUser = async (userData) => {
    try {
      const user = await loginService.login(userData);
      window.localStorage.setItem("loggedUser", JSON.stringify(user));
      blogService.setToken(user.token);
      dispatchUser({ type: "SET", payload: user });
    } catch (error) {
      notify({ type: "danger", text: error.response.data.error });
    }
  };

  const logoutUser = () => {
    window.localStorage.removeItem("loggedUser");
    blogService.setToken(null);
    dispatchUser({ type: "DELETE" });
  };

  if (user === null) {
    return (
      <div className="container p-4">
        <Notification />
        <LoginForm loginUser={loginUser} />
      </div>
    );
  }
  return (
    <div className="container p-4">
      {/* <h2>Blog App</h2> */}
      <Navbar
        bg="primary"
        data-bs-theme="dark"
        expand="lg"
        className="bg-body-tertiary my-4"
      >
        <Container>
          <Navbar.Brand href="/">Blog-App</Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav"></Navbar.Collapse>
          <Nav className="me-auto">
            <Nav.Link href="#" as="span">
              <Link style={{ padding: 5 }} to="/">
                Blogs
              </Link>
            </Nav.Link>
            <Nav.Link href="#" as="span">
              <Link style={{ padding: 5 }} to="/users">
                Users
              </Link>
            </Nav.Link>
          </Nav>
          <Navbar.Toggle />
          <Navbar.Collapse className="justify-content-end">
            <Navbar.Text>
              Logged in as: {user.name}{" "}
              <Button onClick={logoutUser}>logout</Button>
            </Navbar.Text>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Notification />

      <Routes>
        <Route path="/blogs/:id" element={<Blog blog={blogData} />}></Route>
        <Route
          path="/users/:id"
          element={<UserBlogs user={userData} />}
        ></Route>
        <Route path="/users" element={<Users users={usersWithBlogs} />}></Route>
        <Route path="/" element={<BlogList blogs={blogs} />}></Route>
      </Routes>
    </div>
  );
};

export default App;
