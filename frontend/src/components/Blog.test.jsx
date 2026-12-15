import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { useNotify } from "../contexts/NotificationContext";
import { MemoryRouter } from "react-router-dom";
import { useNavigate, Link } from "react-router-dom";
import UserContext from "../contexts/UserContext";

import blogService from "../services/blogs";
import Blog from "./Blog";

vi.mock("../services/blogs", () => ({
  default: {
    update: vi.fn(),
    remove: vi.fn(),
    addComment: vi.fn(),
  },
}));

vi.mock("../contexts/NotificationContext", () => ({
  useNotify: vi.fn(),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useNavigate: vi.fn(),
  }
})

const renderWithProviders = (ui, { user } = {}) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <UserContext.Provider value={[user]}>
        <MemoryRouter>
          {ui}
        </MemoryRouter>
        
      </UserContext.Provider>
    </QueryClientProvider>
  )
}

const queryClient = new QueryClient();

describe("Blog component", () => {
  const blog = {
    id: "1",
    title: "first blog",
    author: "some author",
    url: "https://www.example.com",
    likes: 6,
    user: {
      name: "test user",
      username: "testuser",
    },
    comments: ["first comment"]
  };

  const currentUser = { username: "testuser", name: "test user" };

  const mockNotify = vi.fn();
  const mockNavigate = vi.fn();
  beforeEach(() => {
    useNotify.mockReturnValue(mockNotify);
    useNavigate.mockReturnValue(mockNavigate);
    vi.clearAllMocks();
  });

  test("renders blog title, url and likes", () => {
    renderWithProviders(<Blog blog={blog} />, {user: currentUser});

    const title = screen.getByText("first blog", { exact: false });
    const author = screen.getByText("some author", { exact: false });
    const url = screen.queryByText("https://www.example.com");
    const likes = screen.queryByText("6 likes", { exact: false });

    expect(title).toBeInTheDocument();
    expect(author).toBeInTheDocument();
    expect(url).toBeInTheDocument();
    expect(likes).toBeInTheDocument();
  });

  test("renders remove button only for the blog owner", () => {
    renderWithProviders(<Blog blog={blog} />, { user: currentUser });
    expect(screen.getByText("remove")).toBeInTheDocument();
  });

  test("calls update mutation when like button clicked", async () => {
    const user = userEvent.setup();
    blogService.update.mockResolvedValue({ ...blog, likes: blog.likes + 1 });

    renderWithProviders(<Blog blog={blog} />, { user: currentUser });

    const likeButton = screen.getByText("like");
    await user.click(likeButton);

    expect(blogService.update).toHaveBeenCalledWith(
      expect.objectContaining({
      id: blog.id,
      likes: blog.likes + 1,
    }),
    expect.anything()
    )
  });

  test("calls remove mutation when confirmed", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValueOnce(true);

    renderWithProviders(<Blog blog={blog} />, { user: currentUser });

    const removeButton = screen.getByText("remove");
    await user.click(removeButton);

    expect(blogService.remove).toHaveBeenCalledWith(blog.id, expect.anything());
  });

  test("adds comment successfully", async () => {
    const user = userEvent.setup();
    blogService.addComment.mockResolvedValue({
      ...blog,
      comments: [...blog.comments, "new comment"],
    });

    renderWithProviders(<Blog blog={blog} />, { user: currentUser });

    const input = screen.getByRole("textbox");
    await user.type(input, "new comment");

    const button = screen.getByRole("button", { name: "add comment" });
    await user.click(button);

    expect(blogService.addComment).toHaveBeenCalledWith({
      blogId: blog.id,
      comment: "new comment",
    },
    expect.anything()
  );
    
  });

});
