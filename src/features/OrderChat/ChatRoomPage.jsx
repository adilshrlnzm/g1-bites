// Feature: Order chat · owner 2419609
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useMessages } from './useOrderChat.js'
import './orderChat.css'

function ChatRoomPage() {
  const { chatId } = useParams()
  const { user } = useAuth()
  const { messages, error, send } = useMessages(chatId, user)
  const [text, setText] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!text.trim()) return
    // Not awaited: offline, the message shows "Sending…" until the connection returns
    send(text.trim()).catch(() => alert('Message not sent.'))
    setText('')
  }

  return (
    <section>
      <Link to="/OrderChat">← Back to chats</Link>
      <h2 className="section-title">Order chat</h2>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="card chat-box">
        {messages.length === 0 && <p className="muted">No messages yet.</p>}
        {messages.map((m) => (
          <p key={m.id} className={m.senderId === user.uid ? 'bubble mine' : 'bubble'}>
            {m.text}
            {m.pending && <small> Sending…</small>}
          </p>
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