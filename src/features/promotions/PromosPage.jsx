import { useContext, useEffect, useState } from 'react'
import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'
import { AuthContext } from '../../context/auth-context.js'

function PromosPage() {
    const { user } = useContext(AuthContext)
    const [promos, setPromos] = useState([])
    const [code, setCode] = useState('')
    const [discountType, setDiscountType] = useState('percent')
    const [value, setValue] = useState('')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [activePromos, setActivePromos] = useState([])

    useEffect(() => {
        if (!user) return

        const q = query(
            collection(db, 'promos'),
            where('vendorId', '==', user.uid)
        )

        const unsubscribe = onSnapshot(
            q,
            (snap) => {
                const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
                setPromos(list)
            },
            (err) => setError(err.message)
        )

        const activePromosQuery = query(
            collection(db, 'promos'),
            where('isActive', '==', true)
        )

        const unsubActive = onSnapshot(
            activePromosQuery,
            (snap) => {
                const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
                setActivePromos(list)
            },
            (err) => setError(err.message)
        )

        return () => {
            unsubscribe()
            unsubActive()
        }
    }, [user])

    async function handleCreate(e) {
        e.preventDefault()
        setError('')

        const cleanCode = code.trim().toUpperCase()
        const numValue = Number(value)

        if (!cleanCode) {
            setError('Enter a promo code.')
            return
        }
        if (!numValue || numValue <= 0) {
            setError('Enter a valid discount value.')
            return
        }
        if (discountType === 'percent' && numValue > 100) {
            setError('Percentage cannot exceed 100.')
            return
        }

        setSaving(true)
        try {
            await addDoc(collection(db, 'promos'), {
                code: cleanCode,
                vendorId: user.uid,
                discountType,
                value: numValue,
                isActive: true,
                createdAt: serverTimestamp(),
            })
            setCode('')
            setValue('')
            setDiscountType('percent')
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    async function handleToggle(promo) {
        try {
            await updateDoc(doc(db, 'promos', promo.id), {
                isActive: !promo.isActive,
            })
        } catch (err) {
            setError(err.message)
        }
    }

    async function handleDelete(id) {
        try {
            await deleteDoc(doc(db, 'promos', id))
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div style={{ maxWidth: 640, margin: '0 auto', padding: '1rem' }}>
            {/* Checking for any active codes to be used */}
            <h2>Available promos</h2>
            {activePromos.length === 0 ? (
                <p>No active promo codes right now.</p>
            ) : (
                <ul>
                    {activePromos.map((promo) => (
                        <li key={promo.id}>
                            <strong>{promo.code}</strong>{' '}
                            <span>
                                ({promo.discountType === 'percent'
                                    ? `${promo.value}% off`
                                    : `${promo.value} off`})
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {/* Creating promotional codes */}
            <h1>Promotions</h1>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <form
                onSubmit={handleCreate}
                style={{
                    display: 'grid',
                    gap: '0.75rem',
                    padding: '1rem',
                    border: '1px solid #ccc',
                    borderRadius: 8,
                    marginBottom: '1.5rem',
                }}
            >
                <h2>Create promo code</h2>
                <label>
                    Code{' '}
                    <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="e.g. SAVE10"
                        required
                    />
                </label>

                <label>
                    Discount type{' '}
                    <select
                        value={discountType}
                        onChange={(e) => setDiscountType(e.target.value)}
                    >
                        <option value="percent">Percentage (%)</option>
                        <option value="flat">Flat amount</option>
                    </select>
                </label>

                <label>
                    Value{' '}
                    <input
                        type="number"
                        min="1"
                        step="any"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder={discountType === 'percent' ? '10' : '5'}
                        required
                    />
                </label>

                <button type="submit" disabled={saving} className="btn">
                    {saving ? 'Creating...' : 'Create Promo'}
                </button>
            </form>

            {/* Promotional codes the creator has made */}
            <h2>Your promo codes</h2>
            {promos.length === 0 ? (
                <p>No promo codes yet.</p>
            ) : (
                <ul>
                    {promos.map((promo) => (
                        <li
                            key={promo.id}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '0.75rem 1rem',
                                border: '1px solid #ccc',
                                borderRadius: 8,
                            }}
                        >
                            <div>
                                <strong>{promo.code}</strong>{' '}
                                <span>
                                    ({promo.discountType === 'percent'
                                        ? `${promo.value}% off`
                                        : `${promo.value} off`})
                                </span>
                                <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>
                                    Status: {promo.isActive ? 'Active' : 'Inactive'}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button type="button" className = "btn" onClick={() => handleToggle(promo)}>
                                    {promo.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                                <button type="button" className = "btn-danger" onClick={() => handleDelete(promo.id)}>
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default PromosPage