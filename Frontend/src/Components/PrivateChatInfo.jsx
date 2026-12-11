import "../Styles.css";
import { useAuth } from "../../Context/authProvider.jsx";
import { useEffect, useContext } from "react";
import { ContactsContext } from "../../Context/contactsProvider.jsx";

export default function PrivateChatInfo({ chatData }) {
  const { user } = useAuth();
  const { contacts } = useContext(ContactsContext);

  const otherUserId = chatData?.participants?.find(
    (p) => p.user.id !== user.id,
  )?.user;

  const contact = contacts.find((c) => c.contactId === otherUserId?.id);

  const contactAlias = contact?.alias;


  useEffect(() => {
    console.log(otherUserId)
  }, [otherUserId])

  return (
    <div>
      <h1 style={{ cursor: "pointer" }}>{contactAlias}</h1>
      <h2 style={{ cursor: "pointer" }}>{otherUserId?.name ?? ""}</h2>
      <p>
        {chatData.participants?.find((p) => p.user.id !== user.id)?.user?.phone}
      </p>
      <p style={{ cursor: "pointer" }}>
        {otherUserId?.description || "No description"}
      </p>
    </div>
  );
}
