import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import {
  ClipboardList,
  MessageSquare,
  FileText,
  Award,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  Send,
  Loader2,
  Download,
  Upload,
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  Package,
  Search,
  Filter,
  X,
  Plus,
  RefreshCw,
  BarChart,
  Star,
  Shield,
  Clock,
  Target,
  Briefcase,
  HelpCircle,
  UserCircle,
  Eye,
  Zap,
  ArrowRight,
  PlayCircle
} from 'lucide-react'

// Agent IDs from workflow.json
const AGENT_IDS = {
  INTAKE: '696a2262a5272eccb326c42f',
  RFP_MANAGER: '696a2244a5272eccb326c42b',
  TECH_VALIDATOR: '696a22279ea90559bbf3e6f5',
  SUPPLIER_EVAL: '696a227f9ea90559bbf3e6fc',
  GOVERNANCE: '696a229e9ea90559bbf3e700'
}

// TypeScript interfaces based on ACTUAL test responses
interface PartComponent {
  name: string
  quantity: number
  unit: string
  specifications: string
}

interface StructuredIntent {
  sourcing_category: string
  parts_components: PartComponent[]
  quality_requirements: string[]
  delivery_timeline: string
  budget_constraints: string
  evaluation_priorities: string[]
}

interface IntakeResponse {
  conversation_stage: string
  structured_intent: StructuredIntent
  clarifying_questions: string[]
  completeness_score: number
  next_action: string
}

interface PricingTableItem {
  line_item: string
  description: string
  quantity: number
  unit: string
}

interface EvaluationCriterion {
  criterion: string
  weight: number
  description: string
}

interface ComplianceCheckItem {
  requirement: string
  status: string
}

interface RFPDocument {
  executive_summary: string
  scope_of_work: string
  technical_specifications: string
  pricing_table: PricingTableItem[]
  evaluation_criteria: EvaluationCriterion[]
  terms_and_conditions: string
  submission_deadline: string
}

interface RFPResponse {
  rfp_document: RFPDocument
  validation_summary: string
  compliance_checklist: ComplianceCheckItem[]
  recommendations: string[]
}

interface ValidationIssue {
  severity: string
  category: string
  description: string
  suggestion: string
}

interface TechValidationResponse {
  validation_status: string
  issues_found: ValidationIssue[]
  compliant_standards: string[]
  missing_standards: string[]
  improvement_recommendations: string[]
  feasibility_assessment: string
}

interface ScoreBreakdown {
  price: number
  quality: number
  delivery: number
  technical: number
  experience: number
}

interface RankedSupplier {
  rank: number
  supplier_name: string
  total_score: number
  score_breakdown: ScoreBreakdown
  pricing_summary: string
  strengths: string[]
  weaknesses: string[]
  compliance_status: string
}

interface SensitivityAnalysis {
  price_weight_impact: string
  quality_weight_impact: string
  key_trade_offs: string[]
}

interface SupplierEvalResponse {
  ranked_suppliers: RankedSupplier[]
  sensitivity_analysis: SensitivityAnalysis
  recommendations: string[]
  missing_information: string[]
}

interface ComplianceChecklistItem {
  requirement: string
  status: string
  evidence: string
}

interface AwardDocumentation {
  executive_summary: string
  selected_supplier: string
  award_justification: string
  evaluation_summary: string
  compliance_checklist: ComplianceChecklistItem[]
  risk_assessment: string
  contract_value: string
  award_date: string
}

interface InstitutionalLearnings {
  category: string
  key_insights: string[]
  best_practices: string[]
  lessons_learned: string[]
  recommended_improvements: string[]
}

interface GovernanceResponse {
  award_documentation: AwardDocumentation
  institutional_learnings: InstitutionalLearnings
  notification_status: string
  audit_trail_complete: boolean
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface SourcingEvent {
  id: string
  name: string
  category: string
  status: 'draft' | 'discovery' | 'rfp_review' | 'bid_collection' | 'evaluation' | 'awarded' | 'cancelled'
  createdAt: Date
  updatedAt: Date
  currentStage: number
  completenessScore?: number
  structuredIntent?: StructuredIntent
  rfpDocument?: RFPDocument
  validationResults?: TechValidationResponse
  supplierRankings?: RankedSupplier[]
  awardPackage?: GovernanceResponse
}

type Screen = 'dashboard' | 'intent_discovery' | 'rfp_review' | 'bid_collection' | 'award_package'

type UserRole = 'category_manager' | 'strategic_sourcing_manager' | 'procurement_pmo'

interface RoleConfig {
  id: UserRole
  name: string
  description: string
  permissions: {
    createEvents: boolean
    approveRFP: boolean
    evaluateBids: boolean
    approveAward: boolean
    viewAuditDocs: boolean
  }
}

// Stage configuration
const STAGES = [
  { id: 1, name: 'Discovery', icon: MessageSquare, color: '#0d9488' },
  { id: 2, name: 'RFP Review', icon: FileText, color: '#0d9488' },
  { id: 3, name: 'Bid Collection', icon: Users, color: '#0d9488' },
  { id: 4, name: 'Evaluation', icon: BarChart, color: '#0d9488' },
  { id: 5, name: 'Award', icon: Award, color: '#0d9488' }
]

// Role configurations
const ROLES: Record<UserRole, RoleConfig> = {
  category_manager: {
    id: 'category_manager',
    name: 'Category Manager',
    description: 'Create sourcing events, review requirements, approve RFPs',
    permissions: {
      createEvents: true,
      approveRFP: true,
      evaluateBids: false,
      approveAward: false,
      viewAuditDocs: false
    }
  },
  strategic_sourcing_manager: {
    id: 'strategic_sourcing_manager',
    name: 'Strategic Sourcing Manager',
    description: 'Evaluate bids, review rankings, approve awards',
    permissions: {
      createEvents: false,
      approveRFP: false,
      evaluateBids: true,
      approveAward: true,
      viewAuditDocs: false
    }
  },
  procurement_pmo: {
    id: 'procurement_pmo',
    name: 'Procurement PMO',
    description: 'View audit documentation, compliance reports, all events',
    permissions: {
      createEvents: false,
      approveRFP: false,
      evaluateBids: false,
      approveAward: false,
      viewAuditDocs: true
    }
  }
}

// ============= INLINE COMPONENT DEFINITIONS =============

function WelcomeOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-auto border-2 border-teal-600 shadow-2xl">
        <CardHeader className="bg-gradient-to-r from-[#1a365d] to-[#2d5a8f] text-white relative">
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="absolute top-4 right-4 text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <div>
              <CardTitle className="text-3xl font-bold">Manufacturing RFP/RFQ Orchestration</CardTitle>
              <CardDescription className="text-blue-100 text-lg mt-1">
                AI-Powered Sourcing Event Management
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          <div>
            <h3 className="text-2xl font-bold text-[#1a365d] mb-3">Transform Your Sourcing Process</h3>
            <p className="text-lg text-gray-700 leading-relaxed">
              Reduce sourcing cycles from <span className="font-bold text-teal-600">8-16 weeks to just days</span> with
              AI-powered automation. Our intelligent workflow orchestrates the entire RFP/RFQ process from initial
              requirements through supplier award.
            </p>
          </div>

          <Separator className="bg-gray-300" />

          <div>
            <h3 className="text-xl font-bold text-[#1a365d] mb-4 flex items-center gap-2">
              <PlayCircle className="h-6 w-6 text-teal-600" />
              5-Stage Intelligent Workflow
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {STAGES.map((stage, index) => {
                const Icon = stage.icon
                return (
                  <div key={stage.id} className="relative">
                    <Card className="border-2 border-gray-200 hover:border-teal-600 transition-all">
                      <CardContent className="p-4 text-center">
                        <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <div className="font-bold text-sm text-gray-900 mb-1">Stage {stage.id}</div>
                        <div className="text-sm text-gray-700">{stage.name}</div>
                      </CardContent>
                    </Card>
                    {index < STAGES.length - 1 && (
                      <div className="hidden md:block absolute top-1/2 -right-2 transform -translate-y-1/2 z-10">
                        <ArrowRight className="h-5 w-5 text-teal-600" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <Separator className="bg-gray-300" />

          <div>
            <h3 className="text-xl font-bold text-[#1a365d] mb-4 flex items-center gap-2">
              <Users className="h-6 w-6 text-teal-600" />
              Role-Based Access
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.values(ROLES).map((role) => (
                <Card key={role.id} className="border-2 border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <UserCircle className="h-5 w-5 text-teal-600" />
                      <h4 className="font-bold text-gray-900">{role.name}</h4>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{role.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <Separator className="bg-gray-300" />

          <div className="bg-teal-50 p-6 rounded-lg border-2 border-teal-200">
            <h3 className="text-xl font-bold text-teal-900 mb-3 flex items-center gap-2">
              <Zap className="h-6 w-6" />
              Key Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-teal-900">AI-Powered Intent Discovery</div>
                  <div className="text-sm text-teal-700">Conversational requirements gathering</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-teal-900">Automated RFP Generation</div>
                  <div className="text-sm text-teal-700">Standards-compliant documentation</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-teal-900">Technical Validation</div>
                  <div className="text-sm text-teal-700">ISO/ASME/ASTM compliance checks</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-teal-900">Intelligent Supplier Ranking</div>
                  <div className="text-sm text-teal-700">Multi-criteria evaluation & sensitivity analysis</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-teal-900">Governance & Compliance</div>
                  <div className="text-sm text-teal-700">Complete audit trail & documentation</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-teal-900">Institutional Learning</div>
                  <div className="text-sm text-teal-700">Capture insights & best practices</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="bg-gray-50 border-t border-gray-200 p-6">
          <Button
            onClick={onClose}
            size="lg"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white text-lg py-6"
          >
            <PlayCircle className="mr-2 h-6 w-6" />
            Get Started
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

function StageProgressStepper({ currentStage }: { currentStage: number }) {
  return (
    <div className="w-full py-8">
      <div className="flex items-center justify-between max-w-4xl mx-auto">
        {STAGES.map((stage, index) => {
          const isCompleted = currentStage > stage.id
          const isCurrent = currentStage === stage.id
          const Icon = stage.icon

          return (
            <div key={stage.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                    isCompleted
                      ? 'bg-teal-600 border-teal-600 text-white'
                      : isCurrent
                      ? 'bg-white border-teal-600 text-teal-600'
                      : 'bg-white border-gray-300 text-gray-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                </div>
                <span
                  className={`mt-2 text-sm font-medium ${
                    isCompleted || isCurrent ? 'text-gray-900' : 'text-gray-500'
                  }`}
                >
                  {stage.name}
                </span>
              </div>
              {index < STAGES.length - 1 && (
                <div className="flex-1 h-0.5 mx-4 mt-[-20px]">
                  <div
                    className={`h-full ${
                      isCompleted ? 'bg-teal-600' : 'bg-gray-300'
                    }`}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[70%] rounded-lg px-4 py-3 ${
          isUser
            ? 'bg-teal-600 text-white'
            : 'bg-gray-100 text-gray-900 border border-gray-200'
        }`}
      >
        <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</div>
        <div
          className={`text-xs mt-2 ${
            isUser ? 'text-teal-100' : 'text-gray-500'
          }`}
        >
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const getStatusColor = (s: string) => {
    switch (s) {
      case 'awarded':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'evaluation':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'bid_collection':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'rfp_review':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'discovery':
        return 'bg-teal-100 text-teal-800 border-teal-200'
      case 'draft':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <Badge variant="outline" className={`${getStatusColor(status)} border font-medium`}>
      {status.replace('_', ' ').toUpperCase()}
    </Badge>
  )
}

function SeverityBadge({ severity }: { severity: string }) {
  const getColor = (s: string) => {
    switch (s) {
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'info':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <Badge variant="outline" className={`${getColor(severity)} border text-xs`}>
      {severity.toUpperCase()}
    </Badge>
  )
}

// ============= MAIN COMPONENT =============

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard')
  const [activeEvent, setActiveEvent] = useState<SourcingEvent | null>(null)
  const [events, setEvents] = useState<SourcingEvent[]>([
    {
      id: 'EVT-2026-001',
      name: 'Industrial Bearings Q2 2026',
      category: 'Machining',
      status: 'discovery',
      createdAt: new Date('2026-01-10'),
      updatedAt: new Date(),
      currentStage: 1,
      completenessScore: 40
    }
  ])

  // Welcome overlay state
  const [showWelcome, setShowWelcome] = useState(false)

  // User role state
  const [currentRole, setCurrentRole] = useState<UserRole>('category_manager')

  // Check if first visit
  useEffect(() => {
    const hasVisited = localStorage.getItem('rfp_orchestration_visited')
    if (!hasVisited) {
      setShowWelcome(true)
      localStorage.setItem('rfp_orchestration_visited', 'true')
    }
  }, [])

  const handleCloseWelcome = () => {
    setShowWelcome(false)
  }

  const handleOpenHelp = () => {
    setShowWelcome(true)
  }

  const currentRoleConfig = ROLES[currentRole]

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [userInput, setUserInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [intakeResponse, setIntakeResponse] = useState<IntakeResponse | null>(null)

  // RFP state
  const [rfpLoading, setRfpLoading] = useState(false)
  const [rfpResponse, setRfpResponse] = useState<RFPResponse | null>(null)
  const [validationResponse, setValidationResponse] = useState<TechValidationResponse | null>(null)

  // Bid evaluation state
  const [bidInput, setBidInput] = useState('')
  const [evalLoading, setEvalLoading] = useState(false)
  const [evalResponse, setEvalResponse] = useState<SupplierEvalResponse | null>(null)
  const [selectedSupplier, setSelectedSupplier] = useState<string>('')

  // Award state
  const [awardLoading, setAwardLoading] = useState(false)
  const [governanceResponse, setGovernanceResponse] = useState<GovernanceResponse | null>(null)

  // ============= EVENT HANDLERS =============

  const handleStartNewEvent = () => {
    const newEvent: SourcingEvent = {
      id: `EVT-2026-${String(events.length + 1).padStart(3, '0')}`,
      name: `New Sourcing Event ${events.length + 1}`,
      category: 'General',
      status: 'discovery',
      createdAt: new Date(),
      updatedAt: new Date(),
      currentStage: 1
    }
    setEvents([newEvent, ...events])
    setActiveEvent(newEvent)
    setChatMessages([
      {
        role: 'assistant',
        content: "Hello! I'm here to help structure your sourcing requirements. Please describe what you need to source, including quantities, specifications, and any quality or timeline requirements.",
        timestamp: new Date()
      }
    ])
    setCurrentScreen('intent_discovery')
  }

  const handleViewEvent = (event: SourcingEvent) => {
    setActiveEvent(event)
    if (event.status === 'discovery') {
      setCurrentScreen('intent_discovery')
      if (chatMessages.length === 0) {
        setChatMessages([
          {
            role: 'assistant',
            content: "Hello! I'm here to help structure your sourcing requirements. Please describe what you need to source.",
            timestamp: new Date()
          }
        ])
      }
    } else if (event.status === 'rfp_review') {
      setCurrentScreen('rfp_review')
    } else if (event.status === 'bid_collection' || event.status === 'evaluation') {
      setCurrentScreen('bid_collection')
    } else if (event.status === 'awarded') {
      setCurrentScreen('award_package')
    }
  }

  const handleSendMessage = async () => {
    if (!userInput.trim() || chatLoading) return

    const newMessage: ChatMessage = {
      role: 'user',
      content: userInput,
      timestamp: new Date()
    }
    setChatMessages(prev => [...prev, newMessage])
    setUserInput('')
    setChatLoading(true)

    try {
      const result = await callAIAgent(userInput, AGENT_IDS.INTAKE)

      if (result.success && result.response.status === 'success') {
        const data = result.response.result as IntakeResponse
        setIntakeResponse(data)

        // Add assistant response with clarifying questions
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: data.clarifying_questions.length > 0
            ? `Thank you! I've captured the following:\n\nCategory: ${data.structured_intent.sourcing_category}\nComponents: ${data.structured_intent.parts_components.map(p => `${p.name} (${p.quantity} ${p.unit})`).join(', ')}\n\nTo complete the requirements, I have some questions:\n\n${data.clarifying_questions.map((q, i) => `${i + 1}. ${q}`).join('\n\n')}\n\nCompleteness: ${data.completeness_score}%`
            : `Great! I've captured all the requirements. Your sourcing intent is ${data.completeness_score}% complete. Ready to generate the RFP?`,
          timestamp: new Date()
        }
        setChatMessages(prev => [...prev, assistantMessage])

        // Update active event
        if (activeEvent) {
          const updated = {
            ...activeEvent,
            completenessScore: data.completeness_score,
            structuredIntent: data.structured_intent,
            updatedAt: new Date()
          }
          setActiveEvent(updated)
          setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
        }
      } else {
        setChatMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: result.response.message || 'Sorry, I encountered an error processing your request.',
            timestamp: new Date()
          }
        ])
      }
    } catch (error) {
      setChatMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'Network error. Please try again.',
          timestamp: new Date()
        }
      ])
    } finally {
      setChatLoading(false)
    }
  }

  const handleGenerateRFP = async () => {
    if (!intakeResponse || !activeEvent) return

    setRfpLoading(true)
    try {
      const intent = intakeResponse.structured_intent
      const message = `Generate an RFP for ${intent.sourcing_category}: ${intent.parts_components.map(p => `${p.name} - ${p.quantity} ${p.unit}, specs: ${p.specifications}`).join('; ')}`

      const result = await callAIAgent(message, AGENT_IDS.RFP_MANAGER)

      if (result.success && result.response.status === 'success') {
        const data = result.response.result as RFPResponse
        setRfpResponse(data)

        // Update event
        const updated = {
          ...activeEvent,
          status: 'rfp_review' as const,
          currentStage: 2,
          rfpDocument: data.rfp_document,
          updatedAt: new Date()
        }
        setActiveEvent(updated)
        setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
        setCurrentScreen('rfp_review')
      }
    } catch (error) {
      console.error('RFP generation error:', error)
    } finally {
      setRfpLoading(false)
    }
  }

  const handleValidateSpecs = async () => {
    if (!rfpResponse) return

    setRfpLoading(true)
    try {
      const result = await callAIAgent(
        `Validate these specifications: ${rfpResponse.rfp_document.technical_specifications}`,
        AGENT_IDS.TECH_VALIDATOR
      )

      if (result.success && result.response.status === 'success') {
        const data = result.response.result as TechValidationResponse
        setValidationResponse(data)
      }
    } catch (error) {
      console.error('Validation error:', error)
    } finally {
      setRfpLoading(false)
    }
  }

  const handleApproveRFP = () => {
    if (!activeEvent || !currentRoleConfig.permissions.approveRFP) return

    const updated = {
      ...activeEvent,
      status: 'bid_collection' as const,
      currentStage: 3,
      updatedAt: new Date()
    }
    setActiveEvent(updated)
    setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
    setCurrentScreen('bid_collection')
  }

  const handleEvaluateBids = async () => {
    if (!bidInput.trim() || evalLoading) return

    setEvalLoading(true)
    try {
      const result = await callAIAgent(bidInput, AGENT_IDS.SUPPLIER_EVAL)

      if (result.success && result.response.status === 'success') {
        const data = result.response.result as SupplierEvalResponse
        setEvalResponse(data)

        if (activeEvent) {
          const updated = {
            ...activeEvent,
            status: 'evaluation' as const,
            currentStage: 4,
            supplierRankings: data.ranked_suppliers,
            updatedAt: new Date()
          }
          setActiveEvent(updated)
          setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
        }
      }
    } catch (error) {
      console.error('Evaluation error:', error)
    } finally {
      setEvalLoading(false)
    }
  }

  const handleGenerateAward = async () => {
    if (!selectedSupplier || !evalResponse || awardLoading || !currentRoleConfig.permissions.approveAward) return

    const supplier = evalResponse.ranked_suppliers.find(s => s.supplier_name === selectedSupplier)
    if (!supplier) return

    setAwardLoading(true)
    try {
      const message = `Generate award package for: Selected Supplier: ${supplier.supplier_name}, Total Score: ${supplier.total_score}, Pricing: ${supplier.pricing_summary}`

      const result = await callAIAgent(message, AGENT_IDS.GOVERNANCE)

      if (result.success && result.response.status === 'success') {
        const data = result.response.result as GovernanceResponse
        setGovernanceResponse(data)

        if (activeEvent) {
          const updated = {
            ...activeEvent,
            status: 'awarded' as const,
            currentStage: 5,
            awardPackage: data,
            updatedAt: new Date()
          }
          setActiveEvent(updated)
          setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
          setCurrentScreen('award_package')
        }
      }
    } catch (error) {
      console.error('Award generation error:', error)
    } finally {
      setAwardLoading(false)
    }
  }

  // ============= SCREEN RENDERERS =============

  const renderDashboard = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#1a365d] to-[#2d5a8f] text-white py-12">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">Manufacturing RFP/RFQ Orchestration</h1>
              <p className="text-lg text-blue-100">AI-powered sourcing event management</p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={handleOpenHelp}
                variant="ghost"
                size="lg"
                className="text-white hover:bg-white/10 border border-white/20"
              >
                <HelpCircle className="mr-2 h-5 w-5" />
                Help
              </Button>
              {currentRoleConfig.permissions.createEvents && (
                <Button
                  onClick={handleStartNewEvent}
                  size="lg"
                  className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg"
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Start New Sourcing Event
                </Button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
            <div className="flex items-center gap-3">
              <UserCircle className="h-6 w-6 text-white" />
              <div>
                <div className="text-sm text-blue-100">Current Role</div>
                <div className="font-semibold text-white">{currentRoleConfig.name}</div>
              </div>
            </div>
            <Separator orientation="vertical" className="h-12 bg-white/20" />
            <div className="flex-1">
              <Label className="text-xs text-blue-100 mb-2 block">Switch Role (Demo)</Label>
              <Select value={currentRole} onValueChange={(value) => setCurrentRole(value as UserRole)}>
                <SelectTrigger className="w-64 bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(ROLES).map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{role.name}</span>
                        <span className="text-xs text-gray-500">{role.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#1a365d]">{events.length}</div>
            </CardContent>
          </Card>
          <Card className="border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Active Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-teal-600">
                {events.filter(e => !['awarded', 'cancelled'].includes(e.status)).length}
              </div>
            </CardContent>
          </Card>
          <Card className="border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Awarded</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {events.filter(e => e.status === 'awarded').length}
              </div>
            </CardContent>
          </Card>
          <Card className="border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">In Evaluation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {events.filter(e => e.status === 'evaluation').length}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-gray-200">
          <CardHeader className="border-b border-gray-200 bg-white">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl text-gray-900">Sourcing Events</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="text-gray-600">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                </Button>
                <Button variant="outline" size="sm" className="text-gray-600">
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">Event ID</TableHead>
                  <TableHead className="font-semibold text-gray-700">Name</TableHead>
                  <TableHead className="font-semibold text-gray-700">Category</TableHead>
                  <TableHead className="font-semibold text-gray-700">Status</TableHead>
                  <TableHead className="font-semibold text-gray-700">Stage</TableHead>
                  <TableHead className="font-semibold text-gray-700">Created</TableHead>
                  <TableHead className="font-semibold text-gray-700">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map(event => (
                  <TableRow key={event.id} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-sm text-gray-600">{event.id}</TableCell>
                    <TableCell className="font-medium text-gray-900">{event.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {event.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={event.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="text-sm text-gray-600">
                          Stage {event.currentStage}/5
                        </div>
                        <Progress value={(event.currentStage / 5) * 100} className="w-20 h-2" />
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {event.createdAt.toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        onClick={() => handleViewEvent(event)}
                        variant="ghost"
                        size="sm"
                        className="text-teal-600 hover:text-teal-700 hover:bg-teal-50"
                      >
                        View
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderIntentDiscovery = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#1a365d] to-[#2d5a8f] text-white py-6">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setCurrentScreen('dashboard')}
                variant="ghost"
                className="text-white hover:bg-white/10"
              >
                <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
                Back to Dashboard
              </Button>
              <Separator orientation="vertical" className="h-8 bg-white/20" />
              <div>
                <h2 className="text-2xl font-bold">{activeEvent?.name}</h2>
                <p className="text-sm text-blue-100">{activeEvent?.id}</p>
              </div>
            </div>
            <StatusBadge status={activeEvent?.status || 'draft'} />
          </div>
        </div>
      </div>

      {activeEvent && <StageProgressStepper currentStage={activeEvent.currentStage} />}

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border-gray-200 h-[600px] flex flex-col">
              <CardHeader className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-5 w-5 text-teal-600" />
                    <CardTitle className="text-xl text-gray-900">Intent Discovery Chat</CardTitle>
                  </div>
                  {intakeResponse && (
                    <div className="flex items-center gap-2 bg-teal-50 px-3 py-1 rounded-full">
                      <Target className="h-4 w-4 text-teal-600" />
                      <span className="text-sm font-medium text-teal-700">
                        {intakeResponse.completeness_score}% Complete
                      </span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0 flex flex-col">
                <ScrollArea className="flex-1 p-6">
                  {chatMessages.map((msg, idx) => (
                    <ChatBubble key={idx} message={msg} />
                  ))}
                  {chatLoading && (
                    <div className="flex justify-start mb-4">
                      <div className="bg-gray-100 rounded-lg px-4 py-3 border border-gray-200">
                        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
                      </div>
                    </div>
                  )}
                </ScrollArea>
                <div className="border-t border-gray-200 p-4 bg-white">
                  <div className="flex gap-2">
                    <Input
                      value={userInput}
                      onChange={e => setUserInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Describe your sourcing requirements..."
                      className="flex-1 border-gray-300"
                      disabled={chatLoading}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={chatLoading || !userInput.trim()}
                      className="bg-teal-600 hover:bg-teal-700 text-white"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {intakeResponse && (
              <>
                <Card className="border-gray-200">
                  <CardHeader className="border-b border-gray-200 bg-white">
                    <CardTitle className="text-lg text-gray-900">Structured Intent</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <Label className="text-xs text-gray-600 uppercase font-semibold">Category</Label>
                      <p className="text-sm text-gray-900 mt-1 font-medium">
                        {intakeResponse.structured_intent.sourcing_category}
                      </p>
                    </div>

                    <Separator className="bg-gray-200" />

                    <div>
                      <Label className="text-xs text-gray-600 uppercase font-semibold">Components</Label>
                      <div className="mt-2 space-y-2">
                        {intakeResponse.structured_intent.parts_components.map((part, idx) => (
                          <div key={idx} className="bg-gray-50 p-3 rounded border border-gray-200">
                            <div className="font-medium text-gray-900 text-sm">{part.name}</div>
                            <div className="text-xs text-gray-600 mt-1">
                              {part.quantity} {part.unit}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">{part.specifications}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator className="bg-gray-200" />

                    <div>
                      <Label className="text-xs text-gray-600 uppercase font-semibold">Completeness</Label>
                      <div className="mt-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-2xl font-bold text-teal-600">
                            {intakeResponse.completeness_score}%
                          </span>
                        </div>
                        <Progress value={intakeResponse.completeness_score} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {intakeResponse.completeness_score >= 80 && (
                  <Card className="border-teal-200 bg-teal-50">
                    <CardHeader>
                      <CardTitle className="text-lg text-teal-900 flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        Ready for RFP Generation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-teal-700 mb-4">
                        Your requirements are sufficiently detailed to generate an RFP document.
                      </p>
                      <Button
                        onClick={handleGenerateRFP}
                        disabled={rfpLoading}
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                      >
                        {rfpLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating RFP...
                          </>
                        ) : (
                          <>
                            <FileText className="mr-2 h-4 w-4" />
                            Generate RFP Document
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const renderRFPReview = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#1a365d] to-[#2d5a8f] text-white py-6">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setCurrentScreen('dashboard')}
                variant="ghost"
                className="text-white hover:bg-white/10"
              >
                <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
                Back to Dashboard
              </Button>
              <Separator orientation="vertical" className="h-8 bg-white/20" />
              <div>
                <h2 className="text-2xl font-bold">{activeEvent?.name}</h2>
                <p className="text-sm text-blue-100">{activeEvent?.id}</p>
              </div>
            </div>
            <StatusBadge status={activeEvent?.status || 'rfp_review'} />
          </div>
        </div>
      </div>

      {activeEvent && <StageProgressStepper currentStage={activeEvent.currentStage} />}

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {rfpResponse && (
              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-teal-600" />
                      <CardTitle className="text-xl text-gray-900">RFP Document</CardTitle>
                    </div>
                    <Button variant="outline" size="sm" className="text-gray-600">
                      <Download className="mr-2 h-4 w-4" />
                      Export PDF
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <Tabs defaultValue="summary" className="w-full">
                    <TabsList className="grid w-full grid-cols-5">
                      <TabsTrigger value="summary">Summary</TabsTrigger>
                      <TabsTrigger value="scope">Scope</TabsTrigger>
                      <TabsTrigger value="technical">Technical</TabsTrigger>
                      <TabsTrigger value="pricing">Pricing</TabsTrigger>
                      <TabsTrigger value="terms">Terms</TabsTrigger>
                    </TabsList>

                    <TabsContent value="summary" className="space-y-4 mt-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Executive Summary</h3>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {rfpResponse.rfp_document.executive_summary}
                        </p>
                      </div>
                    </TabsContent>

                    <TabsContent value="scope" className="space-y-4 mt-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Scope of Work</h3>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {rfpResponse.rfp_document.scope_of_work}
                        </p>
                      </div>
                    </TabsContent>

                    <TabsContent value="technical" className="space-y-4 mt-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Technical Specifications</h3>
                        <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {rfpResponse.rfp_document.technical_specifications}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="pricing" className="mt-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Pricing Table</h3>
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead className="font-semibold text-gray-700">Line Item</TableHead>
                              <TableHead className="font-semibold text-gray-700">Description</TableHead>
                              <TableHead className="font-semibold text-gray-700">Quantity</TableHead>
                              <TableHead className="font-semibold text-gray-700">Unit</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {rfpResponse.rfp_document.pricing_table.map((item, idx) => (
                              <TableRow key={idx}>
                                <TableCell className="font-medium text-gray-900">{item.line_item}</TableCell>
                                <TableCell className="text-sm text-gray-700">{item.description}</TableCell>
                                <TableCell className="text-sm text-gray-900">{item.quantity}</TableCell>
                                <TableCell className="text-sm text-gray-600">{item.unit}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="mt-6">
                        <h3 className="font-semibold text-gray-900 mb-3">Evaluation Criteria</h3>
                        <div className="space-y-3">
                          {rfpResponse.rfp_document.evaluation_criteria.map((criterion, idx) => (
                            <div key={idx} className="bg-gray-50 p-4 rounded border border-gray-200">
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="font-medium text-gray-900">{criterion.criterion}</h4>
                                <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200">
                                  {criterion.weight}%
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-700">{criterion.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="terms" className="space-y-4 mt-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Terms and Conditions</h3>
                        <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {rfpResponse.rfp_document.terms_and_conditions}
                        </div>
                      </div>
                      <div className="mt-4 p-4 bg-blue-50 rounded border border-blue-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-4 w-4 text-blue-700" />
                          <span className="font-semibold text-blue-900">Submission Deadline</span>
                        </div>
                        <p className="text-sm text-blue-700">
                          {new Date(rfpResponse.rfp_document.submission_deadline).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {rfpResponse && (
              <>
                <Card className="border-gray-200">
                  <CardHeader className="border-b border-gray-200 bg-white">
                    <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                      <Shield className="h-5 w-5 text-teal-600" />
                      Technical Validation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    {!validationResponse ? (
                      <div className="text-center py-6">
                        <Button
                          onClick={handleValidateSpecs}
                          disabled={rfpLoading}
                          variant="outline"
                          className="w-full"
                        >
                          {rfpLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Validating...
                            </>
                          ) : (
                            <>
                              <Shield className="mr-2 h-4 w-4" />
                              Run Validation
                            </>
                          )}
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200">
                          <span className="text-sm font-medium text-gray-700">Status</span>
                          <Badge
                            variant="outline"
                            className={
                              validationResponse.validation_status === 'passed'
                                ? 'bg-green-50 text-green-700 border-green-200'
                                : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                            }
                          >
                            {validationResponse.validation_status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>

                        <div>
                          <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                            Issues Found ({validationResponse.issues_found.length})
                          </Label>
                          <ScrollArea className="h-48">
                            <div className="space-y-2">
                              {validationResponse.issues_found.map((issue, idx) => (
                                <div key={idx} className="bg-gray-50 p-3 rounded border border-gray-200">
                                  <div className="flex items-start gap-2 mb-2">
                                    <SeverityBadge severity={issue.severity} />
                                    <span className="text-xs font-medium text-gray-700">{issue.category}</span>
                                  </div>
                                  <p className="text-xs text-gray-600 leading-relaxed">{issue.description}</p>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>

                        <Button
                          onClick={handleValidateSpecs}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Re-validate
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-gray-200">
                  <CardHeader className="border-b border-gray-200 bg-white">
                    <CardTitle className="text-lg text-gray-900">Compliance Checklist</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      {rfpResponse.compliance_checklist.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm text-gray-700">{item.requirement}</span>
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-teal-200 bg-teal-50">
                  <CardContent className="p-4">
                    {currentRoleConfig.permissions.approveRFP ? (
                      <Button
                        onClick={handleApproveRFP}
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve & Publish RFP
                      </Button>
                    ) : (
                      <div className="text-center py-4">
                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                          <AlertCircle className="h-5 w-5" />
                          <span className="font-medium">Permission Required</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Only <strong>Category Managers</strong> can approve RFPs
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const renderBidCollection = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#1a365d] to-[#2d5a8f] text-white py-6">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setCurrentScreen('dashboard')}
                variant="ghost"
                className="text-white hover:bg-white/10"
              >
                <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
                Back to Dashboard
              </Button>
              <Separator orientation="vertical" className="h-8 bg-white/20" />
              <div>
                <h2 className="text-2xl font-bold">{activeEvent?.name}</h2>
                <p className="text-sm text-blue-100">{activeEvent?.id}</p>
              </div>
            </div>
            <StatusBadge status={activeEvent?.status || 'bid_collection'} />
          </div>
        </div>
      </div>

      {activeEvent && <StageProgressStepper currentStage={activeEvent.currentStage} />}

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-gray-200">
              <CardHeader className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Upload className="h-5 w-5 text-teal-600" />
                    <CardTitle className="text-xl text-gray-900">Bid Input</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Enter supplier bid information (one supplier per line)
                    </Label>
                    <Textarea
                      value={bidInput}
                      onChange={e => setBidInput(e.target.value)}
                      placeholder="Example:&#10;Supplier A - Price: $15/unit, Lead time: 4 weeks, Quality cert: ISO 9001, Experience: 15 years&#10;Supplier B - Price: $12/unit, Lead time: 6 weeks, Quality cert: ISO 9001, Experience: 8 years&#10;Supplier C - Price: $18/unit, Lead time: 3 weeks, Quality cert: ISO 9001 + TS16949, Experience: 20 years"
                      className="min-h-[200px] font-mono text-sm border-gray-300"
                    />
                  </div>
                  {currentRoleConfig.permissions.evaluateBids ? (
                    <Button
                      onClick={handleEvaluateBids}
                      disabled={evalLoading || !bidInput.trim()}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                    >
                      {evalLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Evaluating Bids...
                        </>
                      ) : (
                        <>
                          <BarChart className="mr-2 h-4 w-4" />
                          Evaluate Bids
                        </>
                      )}
                    </Button>
                  ) : (
                    <div className="text-center py-6 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="flex items-center gap-2 justify-center text-yellow-800 mb-2">
                        <AlertCircle className="h-5 w-5" />
                        <span className="font-medium">Permission Required</span>
                      </div>
                      <p className="text-sm text-yellow-700">
                        Only <strong>Strategic Sourcing Managers</strong> can evaluate bids
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {evalResponse && (
              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-5 w-5 text-teal-600" />
                      <CardTitle className="text-xl text-gray-900">Ranked Suppliers</CardTitle>
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      {evalResponse.ranked_suppliers.length} Suppliers
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {evalResponse.ranked_suppliers.map((supplier, idx) => (
                      <Card
                        key={idx}
                        className={`border-2 cursor-pointer transition-all ${
                          selectedSupplier === supplier.supplier_name
                            ? 'border-teal-600 bg-teal-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedSupplier(supplier.supplier_name)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                                  supplier.rank === 1
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : supplier.rank === 2
                                    ? 'bg-gray-200 text-gray-700'
                                    : 'bg-orange-100 text-orange-700'
                                }`}
                              >
                                {supplier.rank}
                              </div>
                              <div>
                                <CardTitle className="text-lg">{supplier.supplier_name}</CardTitle>
                                <p className="text-sm text-gray-600 mt-1">{supplier.pricing_summary}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-teal-600">{supplier.total_score}</div>
                              <div className="text-xs text-gray-600">Total Score</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-5 gap-2 mb-4">
                            {Object.entries(supplier.score_breakdown).map(([key, value]) => (
                              <div key={key} className="text-center">
                                <div className="text-lg font-bold text-gray-900">{value}</div>
                                <div className="text-xs text-gray-600 capitalize">{key}</div>
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-2 gap-4 mt-4">
                            <div>
                              <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                                Strengths
                              </Label>
                              <ul className="space-y-1">
                                {supplier.strengths.map((strength, i) => (
                                  <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                                    <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                    <span>{strength}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                                Weaknesses
                              </Label>
                              <ul className="space-y-1">
                                {supplier.weaknesses.map((weakness, i) => (
                                  <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                    <span>{weakness}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <Badge
                              variant="outline"
                              className={
                                supplier.compliance_status === 'compliant'
                                  ? 'bg-green-50 text-green-700 border-green-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                              }
                            >
                              {supplier.compliance_status.toUpperCase()}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {evalResponse && (
              <>
                <Card className="border-gray-200">
                  <CardHeader className="border-b border-gray-200 bg-white">
                    <CardTitle className="text-lg text-gray-900">Sensitivity Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                        Price Weight Impact
                      </Label>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {evalResponse.sensitivity_analysis.price_weight_impact}
                      </p>
                    </div>

                    <Separator className="bg-gray-200" />

                    <div>
                      <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                        Quality Weight Impact
                      </Label>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {evalResponse.sensitivity_analysis.quality_weight_impact}
                      </p>
                    </div>

                    <Separator className="bg-gray-200" />

                    <div>
                      <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                        Key Trade-offs
                      </Label>
                      <ul className="space-y-2">
                        {evalResponse.sensitivity_analysis.key_trade_offs.map((tradeoff, idx) => (
                          <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-teal-600 mt-1">•</span>
                            <span>{tradeoff}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-gray-200">
                  <CardHeader className="border-b border-gray-200 bg-white">
                    <CardTitle className="text-lg text-gray-900">Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <ul className="space-y-3">
                      {evalResponse.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-3 p-3 bg-blue-50 rounded border border-blue-200">
                          <Star className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-blue-900">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {selectedSupplier && (
                  <Card className="border-teal-200 bg-teal-50">
                    <CardHeader>
                      <CardTitle className="text-lg text-teal-900">
                        Generate Award Package
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-teal-700 mb-4">
                        Selected: <strong>{selectedSupplier}</strong>
                      </p>
                      {currentRoleConfig.permissions.approveAward ? (
                        <Button
                          onClick={handleGenerateAward}
                          disabled={awardLoading}
                          className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                        >
                          {awardLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Award className="mr-2 h-4 w-4" />
                              Generate Award Package
                            </>
                          )}
                        </Button>
                      ) : (
                        <div className="text-center py-4 bg-yellow-50 rounded-lg border border-yellow-200">
                          <div className="flex items-center gap-2 justify-center text-yellow-800 mb-2">
                            <AlertCircle className="h-5 w-5" />
                            <span className="font-medium">Permission Required</span>
                          </div>
                          <p className="text-sm text-yellow-700">
                            Only <strong>Strategic Sourcing Managers</strong> can approve awards
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const renderAwardPackage = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#1a365d] to-[#2d5a8f] text-white py-6">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setCurrentScreen('dashboard')}
                variant="ghost"
                className="text-white hover:bg-white/10"
              >
                <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
                Back to Dashboard
              </Button>
              <Separator orientation="vertical" className="h-8 bg-white/20" />
              <div>
                <h2 className="text-2xl font-bold">{activeEvent?.name}</h2>
                <p className="text-sm text-blue-100">{activeEvent?.id}</p>
              </div>
            </div>
            <StatusBadge status={activeEvent?.status || 'awarded'} />
          </div>
        </div>
      </div>

      {activeEvent && <StageProgressStepper currentStage={activeEvent.currentStage} />}

      <div className="container mx-auto px-6 py-8">
        {governanceResponse && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5 text-teal-600" />
                      <CardTitle className="text-xl text-gray-900">Award Documentation</CardTitle>
                    </div>
                    <Button variant="outline" size="sm" className="text-gray-600">
                      <Download className="mr-2 h-4 w-4" />
                      Export Package
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="bg-teal-50 p-6 rounded-lg border border-teal-200">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
                        <Award className="h-8 w-8 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-teal-900">
                          {governanceResponse.award_documentation.selected_supplier}
                        </h3>
                        <p className="text-sm text-teal-700">Selected Supplier</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded border border-teal-200">
                        <DollarSign className="h-5 w-5 text-teal-600 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">
                          {governanceResponse.award_documentation.contract_value}
                        </div>
                        <div className="text-xs text-gray-600">Contract Value</div>
                      </div>
                      <div className="bg-white p-4 rounded border border-teal-200">
                        <Calendar className="h-5 w-5 text-teal-600 mb-2" />
                        <div className="text-lg font-bold text-gray-900">
                          {governanceResponse.award_documentation.award_date}
                        </div>
                        <div className="text-xs text-gray-600">Award Date</div>
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Executive Summary</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {governanceResponse.award_documentation.executive_summary}
                    </p>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Award Justification</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {governanceResponse.award_documentation.award_justification}
                    </p>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Evaluation Summary</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {governanceResponse.award_documentation.evaluation_summary}
                    </p>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Risk Assessment</h3>
                    <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {governanceResponse.award_documentation.risk_assessment}
                      </p>
                    </div>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Compliance Checklist</h3>
                    <div className="space-y-3">
                      {governanceResponse.award_documentation.compliance_checklist.map((item, idx) => (
                        <div key={idx} className="bg-gray-50 p-4 rounded border border-gray-200">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{item.requirement}</h4>
                            <Badge
                              variant="outline"
                              className={
                                item.status === 'met'
                                  ? 'bg-green-50 text-green-700 border-green-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                              }
                            >
                              {item.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{item.evidence}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-teal-600" />
                    Institutional Learnings
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div>
                    <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                      Category
                    </Label>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      {governanceResponse.institutional_learnings.category}
                    </Badge>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                      Key Insights
                    </Label>
                    <ul className="space-y-2">
                      {governanceResponse.institutional_learnings.key_insights.map((insight, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="text-teal-600 mt-1">•</span>
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                      Best Practices
                    </Label>
                    <ul className="space-y-2">
                      {governanceResponse.institutional_learnings.best_practices.map((practice, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>{practice}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Separator className="bg-gray-200" />

                  <div>
                    <Label className="text-xs text-gray-600 uppercase font-semibold mb-2 block">
                      Lessons Learned
                    </Label>
                    <ul className="space-y-2">
                      {governanceResponse.institutional_learnings.lessons_learned.map((lesson, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="text-yellow-600 mt-1">⚠</span>
                          <span>{lesson}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-teal-600" />
                    Audit Trail
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  {currentRoleConfig.permissions.viewAuditDocs ? (
                    <div className="flex items-center gap-3 p-4 bg-green-50 rounded border border-green-200">
                      <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                      <div>
                        <div className="font-semibold text-green-900">Complete</div>
                        <div className="text-sm text-green-700">All audit documentation captured</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 bg-yellow-50 rounded border border-yellow-200">
                      <div className="flex items-center gap-2 justify-center text-yellow-800 mb-2">
                        <Eye className="h-5 w-5" />
                        <span className="font-medium">Restricted Access</span>
                      </div>
                      <p className="text-sm text-yellow-700">
                        Only <strong>Procurement PMO</strong> can view audit documentation
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <CardTitle className="text-lg text-gray-900">Notification Status</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <Badge
                    variant="outline"
                    className={
                      governanceResponse.notification_status === 'sent'
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                    }
                  >
                    {governanceResponse.notification_status.toUpperCase()}
                  </Badge>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  // ============= MAIN RENDER =============

  return (
    <div className="min-h-screen bg-gray-50">
      {showWelcome && <WelcomeOverlay onClose={handleCloseWelcome} />}
      {currentScreen === 'dashboard' && renderDashboard()}
      {currentScreen === 'intent_discovery' && renderIntentDiscovery()}
      {currentScreen === 'rfp_review' && renderRFPReview()}
      {currentScreen === 'bid_collection' && renderBidCollection()}
      {currentScreen === 'award_package' && renderAwardPackage()}
    </div>
  )
}
