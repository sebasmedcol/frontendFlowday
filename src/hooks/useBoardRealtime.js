import { useEffect, useRef } from "react";

export function useBoardRealtime(socket, boardId, reload) {
  const reloadRef = useRef(reload);
  reloadRef.current = reload;

  useEffect(() => {
    if (!socket || !boardId) return;

    socket.emit("board:join", boardId);

    const run = () => reloadRef.current();
    socket.on("item:updated", run);
    socket.on("comment:added", run);

    return () => {
      socket.off("item:updated", run);
      socket.off("comment:added", run);
    };
  }, [socket, boardId]);
}
