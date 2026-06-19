import { useRef, useState } from 'react'
import { saveAs } from 'file-saver'
import { generateSampleCSV } from '../utils/sampleCSV'

interface FileUploadProps {
  onFileLoaded: (file: File) => void
}

export default function FileUpload({ onFileLoaded }: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (!f.name.toLowerCase().endsWith('.csv')) {
      alert('Please upload a CSV file')
      return
    }
    setFile(f)
    onFileLoaded(f)
  }

  const handleDownloadSample = () => {
    const csv = generateSampleCSV()
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    saveAs(blob, 'sample_transactions.csv')
  }

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-xl p-16 text-center cursor-pointer transition-all ${
          dragOver
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-[1.01]'
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800'
        }`}
        onDragOver={e => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => {
          e.preventDefault()
          setDragOver(false)
          const f = e.dataTransfer.files[0]
          if (f) handleFile(f)
        }}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={e => {
            const f = e.target.files?.[0]
            if (f) handleFile(f)
          }}
          className="hidden"
        />
        {file ? (
          <div>
            <p className="text-xl font-semibold text-green-600 dark:text-green-400">✓ {file.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
        ) : (
          <div>
            <div className="text-4xl text-gray-300 dark:text-gray-600 mb-4">📂</div>
            <p className="text-lg font-medium text-gray-600 dark:text-gray-300">
              Drop your CSV file here, or click to browse
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Only .csv files are supported</p>
          </div>
        )}
      </div>

      <div className="text-center">
        <button
          onClick={handleDownloadSample}
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
        >
          🎲 Download sample CSV to test
        </button>
      </div>
    </div>
  )
}
