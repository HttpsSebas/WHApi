import { formatDateToString } from "../../Services/formatDate";
import { AuthContext } from "../../Context/authProvider";
import { useContext, useEffect } from "react";
import "../Styles.css";
import { ContactsContext } from "../../Context/contactsProvider";

export default function ChatTitle({ chatData, presenceData }) {
  const { user } = useContext(AuthContext);
  const { contacts } = useContext(ContactsContext);

  const otherUser = chatData?.participants?.find(
    (p) => p.userId !== user.id,
  )?.user;

  const presence = Array.isArray(presenceData)
    ? presenceData.find((p) => String(p.userId) === String(otherUser?.id))
    : null;

  const lastSeen = formatDateToString(presence?.lastSeenAt);
  const isOnline = presence?.isOnline;

  const isContact = contacts?.some((c) => c.contactId === otherUser?.id);
  const contact = contacts.find((c) => c.contactId === otherUser?.id);

  const displayTitle = isContact ? contact?.alias : otherUser?.phone;

  return (
    <div className="chat-title">
      <h1 className="chat-name">{chatData?.name || displayTitle}</h1>

      {chatData?.type === "PRIVATE" ? (
        <>
          <p className="user-phone">{isContact ? otherUser?.phone : ""}</p>

          <p
            className={`user-state ${
              isOnline ? "user-state-online" : "user-state-offline"
            }`}
          >
            {isOnline ? "Online" : `${lastSeen}`}
          </p>
        </>
      ) : (
        <p className="chat-participants">
          {chatData?.participants
            ?.map((p) => {
              if (p.user.id === user.id) {
                return "You";
              }
              return p.user.displayName;
            })
            .join(", ")}
        </p>
      )}
    </div>
  );
}
