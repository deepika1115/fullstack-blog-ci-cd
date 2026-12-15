import { useContext, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";

import { useNotify } from "../contexts/NotificationContext";
import UserContext from "../contexts/UserContext";

import blogService from "../services/blogs";

import { Row, Form, Button } from "react-bootstrap";

const CommentForm = ({ blog }) => {
  const [comment, setComment] = useState("");

  const queryClient = useQueryClient();

  const addCommentMutation = useMutation({
    mutationFn: blogService.addComment,
    onSuccess: (updatedBlog) => {
      const blogs = queryClient.getQueryData(["blogs"]);
      queryClient.setQueryData(
        ["blogs"],
        blogs.map((b) => {
          return b.id === updatedBlog.id
            ? { ...b, comments: updatedBlog.comments }
            : b;
        }),
      );
    },
    onError: (error) => {
      notify({ type: "danger", text: error.response.data.error });
    },
  });

  const submitComment = (event) => {
    event.preventDefault();
    addCommentMutation.mutate({ blogId: blog.id, comment });
    setComment("");
  };

  return (
    <Form onSubmit={submitComment}>
      <Form.Group>
        <Form.Control
          type="text"
          value={comment}
          onChange={({ target }) => setComment(target.value)}
        ></Form.Control>
      </Form.Group>
      <Button disabled={!comment.trim()} type="submit">
        add comment
      </Button>
    </Form>
  );
};

const Blog = ({ blog }) => {
  const [currentUser] = useContext(UserContext);
  const queryClient = useQueryClient();

  const notify = useNotify();

  const navigate = useNavigate();

  if (!blog) {
    return null;
  }

  const updateBlogMutation = useMutation({
    mutationFn: blogService.update,
    onSuccess: (updatedBlog) => {
      const blogs = queryClient.getQueryData(["blogs"]);
      queryClient.setQueryData(
        ["blogs"],
        blogs.map((b) => {
          return b.id === updatedBlog.id
            ? { ...b, likes: updatedBlog.likes }
            : b;
        }),
      );
    },
    onError: (error) => {
      console.log(error);
      notify({ type: "danger", text: error.response.data.error });
    },
  });

  const removeBlogMutation = useMutation({
    mutationFn: blogService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
    onError: (error) => {
      notify({ type: "danger", text: error.response.data.error });
    },
  });

  const handleLikeClick = () => {
    updateBlogMutation.mutate({ ...blog, likes: blog.likes + 1 });
  };

  const handleRemoveClick = () => {
    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
      removeBlogMutation.mutate(blog.id);
      navigate("/");
    }
  };

  return (
    <div>
      <h2>{blog.title} {blog.author}</h2>
      <div style={{ marginBottom: 10 }}>
        <Link to={blog.url}>{blog.url}</Link> <br />
        {blog.likes} likes{" "}
        <Button variant="success" onClick={handleLikeClick}>
          like
        </Button>
        <br />
        added by <b>{blog.user.name}</b> <br />
        {currentUser.username === blog.user.username && (
          <Button variant="danger" onClick={handleRemoveClick}>
            remove
          </Button>
        )}
      </div>
      <h4>comments</h4>
      <CommentForm blog={blog} />
      <ul>
        {blog.comments?.length !== 0 &&
          blog.comments.map((comment, i) => <li key={i}>{comment}</li>)}
      </ul>
    </div>
  );
};

export default Blog;
