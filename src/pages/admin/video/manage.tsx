// pages/Videos.tsx
import React from "react";
import VideoPlayer from "@/components/media/VideoPlayer";

const videoLinks = [
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "https://www.youtube.com/watch?v=9bZkp7q19f0",
  "https://www.youtube.com/watch?v=3JZ_D3ELwOQ"
];

export default function VideosPage() {
  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      {videoLinks.map((link, idx) => (
        <VideoPlayer key={idx} url={link} />
      ))}
    </div>
  );
}
