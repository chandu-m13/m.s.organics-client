// components/VideoPlayer.tsx
import ReactPlayer from "react-player";

interface VideoPlayerProps {
  url: string;
}

export default function VideoPlayer({ url }: VideoPlayerProps) {
  return (
    <div className="w-full aspect-video">
      <ReactPlayer
        // url={url}
        src={url}
        controls
        width="100%"
        height="100%"
        style={{ borderRadius: "8px", overflow: "hidden" }}
      />
    </div>
  );
}
