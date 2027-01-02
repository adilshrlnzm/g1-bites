// Feature: Order chat · owner 2419609
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useMessages } from './useOrderChat.js'
import { useOrderChatData } from './useOrderChatData.js'
import './orderchat.css'

function ChatRoomPage() {
  const { chatId } = useParams()
  const { user } = useAuth()
  const { messages, fromCache, error, send } = useMessages(chatId, user)
  const [text, setText] = useState('')
  const quickReplies = useOrderChatData()
  // The chat id starts with the student's uid, so anyone else here is the vendor
  const role = chatId.startsWith(`${user.uid}_`) ? 'student' : 'vendor'

  function handleSubmit(event) {
    event.preventDefault()
    if (!text.trim()) return
    // Not awaited: offline, the message shows "Waiting to send" until the connection returns
    send(text.trim()).catch(() => alert('Message not sent.'))
    setText('')
  }

  return (
    <section>
      <Link to="/OrderChat">← Back to chats</Link>
      <h2 className="section-title">Order chat</h2>
      {error && <p className="field-error" role="alert">{error}</p>}
      {fromCache && <p className="muted" role="status">Saved copy from your last visit.</p>}
      <div className="card chat-box">
        {messages.length === 0 && <p className="muted">No messages yet.</p>}
        {messages.map((m) => (
          <p key={m.id} className={m.senderId === user.uid ? 'bubble mine' : 'bubble'}>
            {m.text}
            {m.pending && <small> Waiting to send</small>}
          </p>
        ))}
      </div>
      <div className="quick-replies">
        {quickReplies[role].map((reply) => (
          <button key={reply} type="button" onClick={() => setText(reply)}>
            {reply}
          </button>
        ))}
      </div>
      <form className="chat-form" onSubmit={handleSubmit}>
        <input value={text} onChange={(e) => setText(e.target.value)}
          maxLength={500} placeholder="Type a message" aria-label="Message" />
        <button type="submit" className="btn">Send</button>
      </form>
    </section>
  )
}

export default ChatRoomPage