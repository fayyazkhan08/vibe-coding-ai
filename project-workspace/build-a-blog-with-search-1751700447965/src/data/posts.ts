interface Post {
  id: number;
  title: string;
  excerpt: string;
  content: string;
}

const posts: Post[] = [
  {
    id: 1,
    title: 'Post 1',
    excerpt: 'This is the excerpt of post 1',
    content: 'This is the content of post 1',
  },
  {
    id: 2,
    title: 'Post 2',
    excerpt: 'This is the excerpt of post 2',
    content: 'This is the content of post 2',
  },
  {
    id: 3,
    title: 'Post 3',
    excerpt: 'This is the excerpt of post 3',
    content: 'This is the content of post 3',
  },
];

export default posts;