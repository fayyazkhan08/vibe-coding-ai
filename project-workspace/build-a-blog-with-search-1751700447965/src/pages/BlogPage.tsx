import React, { useState, useEffect } from 'react';
import PostList from '../components/PostList';
import PostDetail from '../components/PostDetail';
import { posts } from '../data/posts';

const BlogPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPosts, setFilteredPosts] = useState(posts);

  useEffect(() => {
    const filteredPosts = posts.filter((post) =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPosts(filteredPosts);
  }, [searchTerm]);

  return (
    <div className="max-w-md mx-auto p-4 pt-6 md:p-6 lg:p-12">
      <input
        type="search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search posts"
        className="w-full p-2 pl-10 text-sm text-gray-700"
      />
      <PostList posts={filteredPosts} />
    </div>
  );
};

export default BlogPage;