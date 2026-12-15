import { useRef, useContext } from "react";
import { Link } from "react-router-dom";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useNotify } from "../contexts/NotificationContext";

import UserContext from "../contexts/UserContext";
import Togglable from "./Togglable";
import BlogForm from "./BlogForm";
import blogService from "../services/blogs";

import { ListGroup } from "react-bootstrap";

const BlogList = ({ blogs }) => {
  const [currentUser] = useContext(UserContext);
  const blogFormRef = useRef();
  const notify = useNotify();

  const queryClient = useQueryClient();

  const newBlogMutaion = useMutation({
    mutationFn: blogService.create,
    onSuccess: (newBlog) => {
      const blogs = queryClient.getQueryData(["blogs"]);
      queryClient.setQueryData(
        ["blogs"],
        blogs.concat({
          ...newBlog,
          user: {
            name: currentUser.name,
            username: currentUser.username,
            id: newBlog.user,
          },
        }),
      );
      notify({
        type: "success",
        text: `a new blog ${newBlog.title} by ${newBlog.author} added`,
      });
      blogFormRef.current.toggleVisibility();
    },
    onError: (error) => {
      notify({ type: "danger", text: error.response.data.error });
    },
  });

  const createBlog = async (blogData) => {
    newBlogMutaion.mutate(blogData);
  };

  return (
    <div>
      <Togglable buttonLabel="create new" ref={blogFormRef}>
        <BlogForm createBlog={createBlog} />
      </Togglable>
      <ListGroup as="ul">
        {[...blogs]
          .sort((a, b) => b.likes - a.likes)
          .map((blog) => (
            <ListGroup.Item variant="light" as="li" key={blog.id}>
              <Link to={`/blogs/${blog.id}`}>{blog.title} {blog.author}</Link>
            </ListGroup.Item>
          ))}
      </ListGroup>
    </div>
  );
};

export default BlogList;
