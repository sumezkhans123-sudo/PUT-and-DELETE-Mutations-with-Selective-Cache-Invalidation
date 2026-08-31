// ─────────────────────────────────────────────────────────────
// TODO: This is your work area. Wire up TWO mutations — edit and delete.
//
// Right now the Save and Delete buttons only log to the console: nothing
// is written to the server, and the list never refreshes.
//
// The service functions are already implemented for you (see threads.service.js):
//   updateThread(id, data)   → PUT /api/threads/:id   (returns the updated thread)
//   deleteThread(id)         → DELETE /api/threads/:id (returns 204 No Content)
//
// Requirements (the auto-grader checks these):
//   import { useMutation, useQueryClient } from "@tanstack/react-query";
//   const queryClient = useQueryClient();
//
//   // EDIT — mutationFn calls updateThread(id, data); on success invalidate BOTH keys:
//   const editMutation = useMutation({
//     mutationFn: ({ id, data }) => updateThread(id, data),
//     onSuccess: (updated, { id }) => {
//       queryClient.invalidateQueries({ queryKey: ["threads"] });      // the list
//       queryClient.invalidateQueries({ queryKey: ["thread", id] });   // this detail
//       setEditing(false);
//     },
//   });
//   // fire it: editMutation.mutate({ id: thread.id, data: { title } })
//   // disable the Save button while editMutation.isPending
//
//   // DELETE — mutationFn calls deleteThread(id); on success invalidate ONLY the list:
//   const deleteMutation = useMutation({
//     mutationFn: deleteThread,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["threads"] });      // list only
//     },
//   });
//   // fire it: deleteMutation.mutate(thread.id)
//   // disable the Delete button while deleteMutation.isPending
//
// Verify in DevTools → Network:
//   • Save → a PUT /api/threads/:id (200) immediately followed by a GET /api/threads refetch.
//   • Delete → a DELETE /api/threads/:id (204) followed by the row disappearing from the list.
// ─────────────────────────────────────────────────────────────

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateThread, deleteThread } from "../services/threads.service";

function ThreadItem({ thread }) {
  const [title, setTitle] = useState(thread.title);
  const [editing, setEditing] = useState(false);

  const queryClient = useQueryClient();

  // PUT mutation
  const editMutation = useMutation({
    mutationFn: ({ id, data }) => updateThread(id, data),

    onSuccess: (updated, { id }) => {
      // Refresh the thread list
      queryClient.invalidateQueries({
        queryKey: ["threads"],
      });

      // Refresh this specific thread's detail
      queryClient.invalidateQueries({
        queryKey: ["thread", id],
      });

      setEditing(false);
    },
  });

  // DELETE mutation
  const deleteMutation = useMutation({
    mutationFn: deleteThread,

    onSuccess: () => {
      // Only the list is affected by deletion
      queryClient.invalidateQueries({
        queryKey: ["threads"],
      });
    },
  });

  if (editing) {
    return (
      <li>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <button
          disabled={editMutation.isPending}
          onClick={() =>
            editMutation.mutate({
              id: thread.id,
              data: { title },
            })
          }
        >
          {editMutation.isPending ? "Saving..." : "Save"}
        </button>
      </li>
    );
  }

  return (
    <li>
      <span>{thread.title}</span>

      <button onClick={() => setEditing(true)}>
        Edit
      </button>

      <button
        disabled={deleteMutation.isPending}
        onClick={() => deleteMutation.mutate(thread.id)}
      >
        {deleteMutation.isPending ? "Deleting..." : "Delete"}
      </button>
    </li>
  );
}

export default ThreadItem;

