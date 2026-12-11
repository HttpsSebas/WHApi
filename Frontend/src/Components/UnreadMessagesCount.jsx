import "../Styles.css";

export default function UnreadMessagesCount({ count }) {
  if (!count || count < 1) return null;

  return (
    <div className="unread-messages-divider">
      <span className="unread-messages-count">
        {count} unread {count === 1 ? "message" : "messages"}
      </span>
    </div>
  );
}
