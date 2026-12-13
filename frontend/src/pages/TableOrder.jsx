import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { findTableByParam } from '../utils/tables'

export default function TableOrder() {
  const { tableId } = useParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('loading') // loading | allowed | error
  const [selectedTableName, setSelectedTableName] = useState('')

  useEffect(() => {
    const matchedTable = findTableByParam(tableId)
    if (!matchedTable) {
      setStatus('error')
      return
    }

    try {
      localStorage.setItem('currentTableId', matchedTable.name)
      window.dispatchEvent(new Event('tableChanged'))
    } catch {
      // ignore storage errors
    }

    setSelectedTableName(matchedTable.name)
    setStatus('allowed')
    const timer = setTimeout(() => {
      navigate('/menu', { replace: true })
    }, 500)

    return () => clearTimeout(timer)
  }, [tableId, navigate])

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white shadow-lg rounded-xl px-8 py-10 max-w-sm text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid Table QR</h2>
          <p className="text-sm text-gray-600 mb-4">
            We could not detect a valid table. Please scan one of the restaurant table QR codes again.
          </p>
          <button
            type="button"
            onClick={() => navigate('/', { replace: true })}
            className="w-full inline-flex justify-center rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white shadow hover:bg-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-800"
          >
            Back to home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white shadow-lg rounded-xl px-8 py-10 flex flex-col items-center text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-orange-500 mb-4" />
        <h2 className="text-xl font-semibold text-emerald-700 mb-2">Welcome!</h2>
        <p className="text-sm text-gray-700 font-medium mb-1">{selectedTableName} selected.</p>
        <p className="text-xs text-gray-500">Opening the menu…</p>
      </div>
    </div>
  )
}
