import React from 'react';

interface PostDetailProps {
  post: Post;
}

const PostDetail: React.FC<PostDetailProps> = ({ post }) => {
  return (
    <div className="max-w-md mx-auto p-4 pt-6 md:p-6 lg:p-12">
      <h1 className="text-2xl">{post.title}</h1>
      <p>{post.content}</p>
    </div>
  );
};

export default PostDetail;