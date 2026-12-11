import { Link } from "react-router-dom";
import { useAuth } from "../../Context/authProvider";
import { useEffect, useContext } from "react";
import { ContactsContext } from "../../Context/contactsProvider";

export default function ChatItem({ chat }) {
  const { user } = useAuth();
  const { contacts } = useContext(ContactsContext);
  const participant = chat?.participants.find((p) => p.userId !== user?.id);
  const participantUser = participant?.user;

  const currentParticipant = chat?.participants.find(
    (p) => p.userId === user?.id,
  );
  const currentParticipantUnreadCount = currentParticipant?.unreadCount;

  const contact = contacts.find(
    (c) => String(c.contactId) === String(participantUser?.id),
  );
  const isContact = Boolean(contact);

  const chatName =
    chat?.type === "GROUP"
      ? chat?.name
      : isContact
        ? contact?.alias
        : participantUser?.phone || participantUser?.displayName;

  const lastMessageContent = chat?.lastMessage?.content;

  console.log("lastMessage", lastMessageContent);

  return (
    <>
      <div className="chat-info">
        <Link to={`/chats/${chat?.id}`}>{chatName ?? "Unknown Chat"}</Link>
        <p>{lastMessageContent ?? "No messages yet"}</p>
      </div>
      <div className="unreadMessagesCount">
        {currentParticipantUnreadCount ?? 0}
      </div>
    </>
  );
}
