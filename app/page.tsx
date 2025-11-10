'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Send, Copy, Download, Settings, Trash2, Upload, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  sources?: Array<{ document: string; section: string; relevance: string }>
}

interface Document {
  id: string
  name: string
  type: string
  uploadDate: Date
  status: 'Active' | 'Pending Review' | 'Archived'
  content: string
}

const SAMPLE_QUESTIONS = [
  'What encryption standards do you use for data at rest?',
  'Do you comply with SOC 2?',
  'How is data encrypted in transit?',
  'What is your data retention policy?',
  'How do you handle access control?',
  'What compliance certifications do you have?'
]

const QUICK_CATEGORIES = [
  'Encryption',
  'Data Storage',
  'Access Control',
  'Compliance',
  'Data Privacy',
  'Incident Response'
]

const SAMPLE_DOCUMENTS: Document[] = [
  {
    id: '1',
    name: 'Security Policy v3.2',
    type: 'Policy',
    uploadDate: new Date('2025-01-15'),
    status: 'Active',
    content: `Security Policy v3.2 - Comprehensive security guidelines including encryption standards (AES-256 for data at rest), access control procedures, incident response protocols, and audit requirements. Data is encrypted using industry-standard AES-256 encryption for at-rest storage and TLS 1.3 for data in transit. Regular security audits are conducted quarterly.`
  },
  {
    id: '2',
    name: 'Infrastructure Documentation',
    type: 'Technical',
    uploadDate: new Date('2025-01-10'),
    status: 'Active',
    content: `Infrastructure Documentation - Details about our cloud infrastructure, database encryption, backup procedures, disaster recovery plans, and network security measures. All data centers are ISO 27001 certified. Backups are encrypted and stored in geographically distributed locations.`
  },
  {
    id: '3',
    name: 'Data Privacy Procedures',
    type: 'Procedure',
    uploadDate: new Date('2025-01-05'),
    status: 'Active',
    content: `Data Privacy Procedures - GDPR and CCPA compliance documentation, data subject rights handling, consent management, data processing agreements, and privacy impact assessment procedures. We maintain data retention policies aligned with applicable regulations.`
  },
  {
    id: '4',
    name: 'Compliance Certifications',
    type: 'Certification',
    uploadDate: new Date('2024-12-20'),
    status: 'Active',
    content: `Compliance Certifications - Current certifications include SOC 2 Type II, ISO 27001, ISO 27018, GDPR compliance, CCPA compliance, and industry-specific compliance standards. All certifications are regularly audited and maintained.`
  }
]

export default function SecurityQuestionnaire() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')
  const [documents, setDocuments] = useState<Document[]>(SAMPLE_DOCUMENTS)
  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const generateMockAnswer = (question: string) => {
    const answerMap: Record<string, { answer: string; sources: Array<{ document: string; section: string; relevance: string }> }> = {
      'encryption standards for data at rest': {
        answer: `We use AES-256 encryption for all data at rest. Our encryption key management follows industry best practices with keys stored in secure hardware security modules (HSMs). All sensitive data is encrypted before storage, and encryption keys are rotated quarterly as per our security policy. Additional encryption layers are implemented at the application level for highly sensitive information.`,
        sources: [
          { document: 'Security Policy v3.2', section: 'Encryption Standards', relevance: 'Defines AES-256 encryption requirements' },
          { document: 'Infrastructure Documentation', section: 'Database Encryption', relevance: 'Details implementation of encryption at rest' }
        ]
      },
      'comply with soc 2': {
        answer: `Yes, we are SOC 2 Type II certified. Our compliance is maintained through continuous monitoring, regular audits, and adherence to strict control frameworks. We undergo annual SOC 2 Type II audits to ensure ongoing compliance. Our controls cover security, availability, processing integrity, confidentiality, and privacy requirements. Audit reports are available upon request under standard NDA agreements.`,
        sources: [
          { document: 'Compliance Certifications', section: 'SOC 2 Type II', relevance: 'Confirms current SOC 2 Type II certification' },
          { document: 'Security Policy v3.2', section: 'Audit Requirements', relevance: 'Details audit procedures and frequency' }
        ]
      },
      'encrypted in transit': {
        answer: `All data in transit is encrypted using TLS 1.3 (or higher), which is the modern standard for secure communication. API endpoints enforce HTTPS exclusively, and we do not allow unencrypted HTTP connections. All data transmitted between clients and servers, as well as between internal services, is encrypted. Certificate management is automated with regular updates to ensure security.`,
        sources: [
          { document: 'Infrastructure Documentation', section: 'TLS Configuration', relevance: 'Details TLS 1.3 implementation' },
          { document: 'Security Policy v3.2', section: 'Data in Transit Protection', relevance: 'Defines requirements for encryption in transit' }
        ]
      },
      'data retention policy': {
        answer: `Our data retention policy is aligned with applicable regulations including GDPR and CCPA. Customer data is retained for the duration of the service agreement plus a defined period for backup and compliance purposes. Data subjects can request deletion at any time, which is processed within 30 days. Automatic purging of expired data occurs on a quarterly basis. Specific retention periods vary by data type and are documented in our Data Processing Agreements.`,
        sources: [
          { document: 'Data Privacy Procedures', section: 'Data Retention', relevance: 'Specifies retention periods and compliance' },
          { document: 'Compliance Certifications', section: 'GDPR/CCPA', relevance: 'Documents regulatory compliance requirements' }
        ]
      }
    }

    const lowerQuestion = question.toLowerCase()
    for (const [key, value] of Object.entries(answerMap)) {
      if (lowerQuestion.includes(key)) {
        return value
      }
    }

    return {
      answer: `Based on our security documentation, we can provide comprehensive answers about our security practices. Our policies ensure data protection through encryption (AES-256 at rest, TLS 1.3 in transit), regular audits, compliance certifications (SOC 2 Type II, ISO 27001, GDPR, CCPA), and strict access control measures. Please feel free to ask more specific questions about any aspect of our security or data privacy practices.`,
      sources: [
        { document: 'Security Policy v3.2', section: 'General Security', relevance: 'Provides overview of security practices' },
        { document: 'Compliance Certifications', section: 'Overview', relevance: 'Lists all active certifications' }
      ]
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    setTimeout(() => {
      const { answer, sources } = generateMockAnswer(inputValue)
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: answer,
        timestamp: new Date(),
        sources
      }
      setMessages(prev => [...prev, botMessage])
      setIsLoading(false)
    }, 1500)
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const insertQuickQuestion = (question: string) => {
    setInputValue(question)
  }

  const exportChat = () => {
    const content = messages
      .map(msg => {
        const time = msg.timestamp.toLocaleTimeString()
        const sender = msg.type === 'user' ? 'You' : 'Assistant'
        let text = `[${time}] ${sender}: ${msg.content}`
        if (msg.sources && msg.sources.length > 0) {
          text += '\n\nSources Referenced:\n'
          msg.sources.forEach(source => {
            text += `- ${source.document} (${source.section}): ${source.relevance}\n`
          })
        }
        return text
      })
      .join('\n\n---\n\n')

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Security & Privacy Questionnaire - Chat Export</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 900px; margin: 0 auto; padding: 20px; }
        .header { border-bottom: 3px solid #1f2937; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { margin: 0; color: #1f2937; }
        .header p { margin: 5px 0; color: #666; }
        .message { margin: 20px 0; padding: 15px; border-radius: 8px; }
        .user-msg { background: #e0e7ff; border-left: 4px solid #4f46e5; }
        .bot-msg { background: #f3f4f6; border-left: 4px solid #9ca3af; }
        .sender { font-weight: bold; color: #1f2937; margin-bottom: 8px; font-size: 14px; }
        .time { font-size: 12px; color: #999; margin-left: 10px; }
        .sources { margin-top: 12px; padding-top: 12px; border-top: 1px solid #ddd; font-size: 13px; color: #666; }
        .source-item { margin: 8px 0; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #999; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Security & Privacy Questionnaire Assistant</h1>
        <p>Chat Export</p>
        <p>Generated on ${new Date().toLocaleString()}</p>
    </div>
    ${messages.map(msg => `
        <div class="message ${msg.type === 'user' ? 'user-msg' : 'bot-msg'}">
            <div class="sender">${msg.type === 'user' ? 'You' : 'Assistant'} <span class="time">${msg.timestamp.toLocaleTimeString()}</span></div>
            <p>${msg.content.replace(/\n/g, '<br>')}</p>
            ${msg.sources && msg.sources.length > 0 ? `
                <div class="sources">
                    <strong>Sources Referenced:</strong>
                    ${msg.sources.map(s => `<div class="source-item">• <strong>${s.document}</strong> (${s.section}): ${s.relevance}</div>`).join('')}
                </div>
            ` : ''}
        </div>
    `).join('')}
    <div class="footer">
        <p>This document contains information from company security and data privacy documentation.</p>
    </div>
</body>
</html>
    `

    const blob = new Blob([htmlContent], { type: 'text/html' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `security-questionnaire-export-${new Date().toISOString().split('T')[0]}.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'].includes(file.type)) {
      setUploadedFile(file)
      const newDoc: Document = {
        id: Date.now().toString(),
        name: file.name,
        type: file.type.includes('pdf') ? 'PDF' : file.type.includes('word') ? 'DOCX' : 'TXT',
        uploadDate: new Date(),
        status: 'Pending Review',
        content: ''
      }
      setDocuments(prev => [...prev, newDoc])
      setUploadedFile(null)
    }
  }

  const deleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id))
    setShowDeleteDialog(null)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'Pending Review':
        return <Clock className="w-4 h-4 text-yellow-600" />
      case 'Archived':
        return <AlertCircle className="w-4 h-4 text-gray-600" />
      default:
        return null
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Security & Privacy Assistant</h1>
          <p className="text-sm text-gray-500">Get accurate answers to security and compliance questions</p>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Export
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Export Chat</DialogTitle>
                  <DialogDescription>Download your conversation as an HTML file</DialogDescription>
                </DialogHeader>
                <Button onClick={exportChat} className="w-full">
                  Download PDF Export
                </Button>
              </DialogContent>
            </Dialog>
          )}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Admin
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Document Management</DialogTitle>
                <DialogDescription>Upload and manage security documentation</DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="upload">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upload">Upload</TabsTrigger>
                  <TabsTrigger value="library">Library</TabsTrigger>
                </TabsList>
                <TabsContent value="upload" className="space-y-4 mt-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition">
                    <Upload className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                    <label className="block cursor-pointer">
                      <span className="text-sm font-medium text-gray-900">Drag and drop documents or click to browse</span>
                      <p className="text-xs text-gray-500 mt-1">PDF, DOCX, TXT (max 25MB)</p>
                      <input
                        type="file"
                        onChange={handleFileUpload}
                        accept=".pdf,.docx,.txt"
                        className="hidden"
                      />
                    </label>
                  </div>
                </TabsContent>
                <TabsContent value="library" className="space-y-3 mt-4">
                  {documents.map(doc => (
                    <Card key={doc.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                            <p className="text-xs text-gray-500">
                              {doc.type} • {doc.uploadDate.toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium">
                            {getStatusIcon(doc.status)}
                            <span className={doc.status === 'Active' ? 'text-green-700' : doc.status === 'Pending Review' ? 'text-yellow-700' : 'text-gray-700'}>
                              {doc.status}
                            </span>
                          </div>
                          <AlertDialog open={showDeleteDialog === doc.id} onOpenChange={(open) => setShowDeleteDialog(open ? doc.id : null)}>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowDeleteDialog(doc.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Document</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{doc.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="flex gap-3 justify-end">
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteDocument(doc.id)}
                                  className="bg-red-600 hover:bg-red-700 text-white"
                                >
                                  Delete
                                </AlertDialogAction>
                              </div>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="bg-white rounded-lg p-12 max-w-md">
                <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Security Assistant</h2>
                <p className="text-gray-600 mb-8">
                  Ask me about our security policies, data privacy practices, or compliance certifications. I'll provide accurate answers backed by our documentation.
                </p>
                <p className="text-sm text-gray-500">Try asking:</p>
                <div className="mt-4 space-y-2 text-sm">
                  {SAMPLE_QUESTIONS.slice(0, 3).map((q, i) => (
                    <button
                      key={i}
                      onClick={() => insertQuickQuestion(q)}
                      className="block w-full text-left p-3 rounded bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition text-xs"
                    >
                      "{q}"
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-2xl rounded-lg px-4 py-3 ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none shadow-sm'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    {message.type === 'bot' && message.sources && message.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs font-semibold text-gray-700 mb-2">Sources Referenced:</p>
                        {message.sources.map((source, idx) => (
                          <div key={idx} className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">{source.document}</span> • {source.relevance}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className={`flex items-center justify-between mt-2 gap-2 text-xs ${
                      message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      <span>{message.timestamp.toLocaleTimeString()}</span>
                      {message.type === 'bot' && (
                        <button
                          onClick={() => copyToClipboard(message.content, message.id)}
                          className={`transition ${copiedId === message.id ? 'text-green-600' : 'hover:text-gray-700'}`}
                          title="Copy to clipboard"
                        >
                          {copiedId === message.id ? 'Copied!' : <Copy className="w-3 h-3" />}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-900 border border-gray-200 rounded-lg rounded-bl-none shadow-sm px-4 py-3">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Quick Categories */}
        {messages.length === 0 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-white">
            <p className="text-xs font-semibold text-gray-600 mb-3 uppercase">Quick Categories</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_CATEGORIES.map((category) => (
                <Button
                  key={category}
                  variant="outline"
                  size="sm"
                  onClick={() => insertQuickQuestion(`Tell me about ${category.toLowerCase()} in your security practices`)}
                  className="text-xs rounded-full"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask any security or data privacy question..."
              className="min-h-[50px] max-h-[120px] resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleSendMessage(e as any)
                }
              }}
            />
            <Button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="self-end flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </Button>
          </form>
          <p className="text-xs text-gray-500 mt-2">Press Ctrl+Enter to send</p>
        </div>
      </div>
    </div>
  )
}
