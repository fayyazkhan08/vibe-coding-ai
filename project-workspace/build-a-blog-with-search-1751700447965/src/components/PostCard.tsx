import React from 'react';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  return (
    <div className="w-full md:w-1/2 xl:w-1/3 p-4">
      <h2 className="text-lg">{post.title}</h2>
      <p>{post.excerpt}</p>
    </div>
  );
};

export default PostCard;