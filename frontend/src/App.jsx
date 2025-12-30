import React, { useEffect, useState } from 'react'

export default function App() {
    const [name, setName] = useState('')
    const [message, setMessage] = useState('')
    const [feedbacks, setFeedbacks] = useState([])
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [notice, setNotice] = useState(null)

    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

    async function fetchFeedbacks() {
        try {
            setLoading(true)
            const res = await fetch(`${API_BASE}/api/feedback`)
            const data = await res.json()
            setFeedbacks(data)
        } catch (err) {
            console.error('Fetch error', err)
            setNotice({ type: 'error', text: 'Unable to load feedbacks' })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchFeedbacks()
    }, [])

    useEffect(() => {
        if (!notice) return
        const t = setTimeout(() => setNotice(null), 3000)
        return () => clearTimeout(t)
    }, [notice])

    async function handleSubmit(e) {
        e.preventDefault()
        if (!name.trim() || !message.trim()) {
            setNotice({ type: 'error', text: 'Please enter both name and message.' })
            return
        }
        try {
            setSubmitting(true)
            const res = await fetch(`${API_BASE}/api/feedback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), message: message.trim() })
            })
            if (!res.ok) throw new Error('Failed to submit')
            const created = await res.json()
            setFeedbacks((s) => [created, ...s])
            setName('')
            setMessage('')
            setNotice({ type: 'success', text: 'Thank you — feedback submitted.' })
        } catch (err) {
            console.error(err)
            setNotice({ type: 'error', text: 'Submission failed. Try again.' })
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="app-root" style={{ minHeight: '100vh' }}>
            <header className="app-header">
                <div className="brand">
                    <h1>Student Feedback</h1>
                    <p className="subtitle">Collect and display class feedback — simple and professional</p>
                </div>
            </header>

            <main className="main">
                <section className="left">
                    <div className="card form-card">
                        <h2>Send Feedback</h2>
                        <form className="form-grid" onSubmit={handleSubmit}>
                            <label className="visually-hidden" htmlFor="name">Your name</label>
                            <input id="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} disabled={submitting} />

                            <label className="visually-hidden" htmlFor="message">Your message</label>
                            <textarea id="message" placeholder="Write a short message" value={message} onChange={(e) => setMessage(e.target.value)} disabled={submitting} />

                            <div className="form-actions">
                                <button className="btn" type="submit" disabled={submitting}>{submitting ? 'Sending...' : 'Submit'}</button>
                                <button type="button" className="btn btn-ghost" onClick={() => { setName(''); setMessage('') }} disabled={submitting}>Clear</button>
                            </div>
                        </form>
                    </div>
                </section>

                <section className="right">
                    <div className="card list-card">
                        <h2>Recent Feedback</h2>
                        {loading ? (
                            <div className="loader" />
                        ) : (
                            <ul className="list">
                                {feedbacks.length === 0 && <li className="empty">No feedback yet — be the first.</li>}
                                {feedbacks.map((f) => (
                                    <li key={f._id} className="item">
                                        <div className="meta">
                                            <strong>{f.name}</strong>
                                            <span>{new Date(f.createdAt).toLocaleString()}</span>
                                        </div>
                                        <p className="message">{f.message}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
            </main>

            {notice && (
                <div className={`toast ${notice.type === 'error' ? 'toast-error' : 'toast-success'}`}>{notice.text}</div>
            )}
        </div>
    )
}
