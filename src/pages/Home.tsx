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
  PlayCircle,
  Mail,
  ExternalLink,
  Copy,
  Info,
  Phone
} from 'lucide-react'

// Agent IDs from workflow.json
const AGENT_IDS = {
  INTAKE: '696a2262a5272eccb326c42f',
  RFP_MANAGER: '696a2244a5272eccb326c42b',
  TECH_VALIDATOR: '696a22279ea90559bbf3e6f5',
  SUPPLIER_EVAL: '696a227f9ea90559bbf3e6fc',
  GOVERNANCE: '696a229e9ea90559bbf3e700'
}

// ============= SAMPLE DATA FOR QUICK TESTING =============

const SAMPLE_INTENT_RESPONSE: IntakeResponse = {
  conversation_stage: "complete",
  structured_intent: {
    sourcing_category: "Precision Machining - Automotive Bearings",
    parts_components: [
      {
        name: "High-Precision Ball Bearings",
        quantity: 5000,
        unit: "units/month",
        specifications: "ABEC-5 grade, inner diameter 25mm, outer diameter 52mm, width 15mm, tolerance +/- 0.001mm, ISO 9001 required"
      }
    ],
    quality_requirements: ["ISO 9001 certification", "IATF 16949 preferred", "Material certification (ASTM/DIN/EN)", "100% dimensional inspection"],
    delivery_timeline: "Q2 2026 start, continuous monthly supply",
    budget_constraints: "Target price $12-18/unit",
    evaluation_priorities: ["Quality certifications", "Delivery lead time", "Price competitiveness", "Industry experience"]
  },
  clarifying_questions: [],
  completeness_score: 95,
  next_action: "generate_rfp"
}

const SAMPLE_RFP_RESPONSE: RFPResponse = {
  rfp_document: {
    executive_summary: "This Request for Proposal (RFP) invites qualified suppliers to submit proposals for the supply of precision bearings intended for automotive-grade applications. The selected supplier must demonstrate capability to deliver high-quality components adhering to stringent technical standards, in volumes appropriate for automotive production over consistent monthly shipments, commencing Q2 2026.",
    scope_of_work: "Supply of 5000 units per month of precision bearings for industrial/automotive use. The supplier must provide full documentation, quality assurance, and ensure compliance with all specified standards. Deliveries are to commence in Q2 2026 and continue per the agreed schedule, supporting automotive assembly lines or related production environments.",
    technical_specifications: "1. Category: Industrial Components – Precision Bearings for Automotive Application.\n2. Quantity: 5000 units/month.\n3. Material: 52100 chrome steel with material certification (ASTM/DIN/EN standards).\n4. Bearing Grade: ABEC 5 (ANSI/ABMA), ISO P5, or equivalent per ISO 492/DIN 620.\n5. Dimensional Tolerance: +/- 0.001mm tolerance on critical dimensions. Reference ISO 1101 for GD&T requirements.\n6. Surface Finish: Raceways and rolling surfaces to have Ra ≤ 0.2 µm.\n7. Quality Management: Supplier must hold ISO 9001 certification as a minimum; preference for IATF 16949.\n8. Inspection/Testing: 100% dimensional, material, and functional inspection required; CMM and surface finish reports to be supplied with each lot.\n9. Packaging and Preservation: Bearings to be individually packed to prevent corrosion or contamination.\n10. Documentation: Certificates of conformance, material certificates, and inspection documentation must accompany each shipment.",
    pricing_table: [
      {
        line_item: "Precision Bearing, ABEC 5/ISO P5, 25x52x15mm",
        description: "Automotive-grade, high-precision bearing as per technical specifications",
        quantity: 5000,
        unit: "units/month"
      },
      {
        line_item: "Documentation & Reporting",
        description: "Material certification, CMM reports, CoC per lot",
        quantity: 1,
        unit: "package/month"
      },
      {
        line_item: "Packaging & Preservation",
        description: "Automotive-compliant packaging, rust-prevention treatment",
        quantity: 5000,
        unit: "units/month"
      }
    ],
    evaluation_criteria: [
      {
        criterion: "Technical Compliance",
        weight: 30,
        description: "Conformance with all technical specifications and documentation requirements."
      },
      {
        criterion: "Cost Competitiveness",
        weight: 20,
        description: "Overall pricing, including packaging and documentation costs."
      },
      {
        criterion: "Supplier Certification & Experience",
        weight: 20,
        description: "ISO 9001 certification (IATF 16949 preferred); proven record for similar supply programs."
      },
      {
        criterion: "Quality Assurance & Testing Protocols",
        weight: 15,
        description: "Demonstrated inspection, traceability, and testing system effectiveness."
      },
      {
        criterion: "Delivery & Lead Time",
        weight: 15,
        description: "Ability to meet volume and timeline requirements starting Q2 2026."
      }
    ],
    terms_and_conditions: "1. All prices to be quoted DDP (Delivered Duty Paid) to buyer's facility.\n2. Payment terms: Net 60 days from receipt of goods and complete documentation.\n3. Supplier must comply with all relevant international and local regulatory, quality, and safety requirements.\n4. Supplier to maintain traceability of all components for a minimum of 10 years.\n5. Any deviations from requirements must be approved in writing by the buyer.\n6. Right to audit: Buyer reserves the right to audit supplier's quality and production systems.\n7. Intellectual property and confidentiality clauses as applicable.",
    submission_deadline: "2026-03-15T17:00:00Z",
    submission_instructions: {
      portal_url: "https://procurement.yourcompany.com/rfp/RFP-2026-001",
      email_fallback: "rfp-submissions@yourcompany.com",
      required_documents: [
        "Technical Compliance Statement",
        "Detailed Pricing Breakdown",
        "Quality Certifications (ISO 9001, IATF 16949)",
        "Company References",
        "Delivery Schedule Commitment"
      ],
      accepted_formats: ["PDF", "Excel (.xlsx)", "Word (.docx)"],
      contact_person: "Sarah Mitchell, Category Manager",
      contact_email: "s.mitchell@yourcompany.com",
      contact_phone: "+1 (555) 123-4567"
    }
  },
  validation_summary: "Technical specifications validated and comply with industry standards. All required elements present.",
  compliance_checklist: [
    { requirement: "Supplier ISO 9001 certified", status: "met" },
    { requirement: "Bearing standard specified (ABEC/ISO/DIN)", status: "met" },
    { requirement: "Material certification included", status: "met" },
    { requirement: "Surface finish and tolerance clarified per ISO/GD&T", status: "met" },
    { requirement: "Documentation with each lot (CoC, test reports)", status: "met" },
    { requirement: "Submission deadline defined", status: "met" },
    { requirement: "Regulatory and safety compliance acknowledged", status: "met" }
  ],
  recommendations: [
    "Consider adding quality hold points for first article inspection",
    "Include supplier site visit requirement in evaluation criteria",
    "Request production capacity verification documents"
  ]
}

const SAMPLE_VALIDATION_RESPONSE: TechValidationResponse = {
  validation_status: "passed_with_warnings",
  issues_found: [
    {
      severity: "warning",
      category: "Material Specification",
      description: "Consider specifying heat treatment requirements for 52100 chrome steel (e.g., through-hardening to 58-65 HRC)",
      suggestion: "Add heat treatment specification to ensure consistent material properties"
    },
    {
      severity: "info",
      category: "Dimensional Tolerances",
      description: "Tolerance of +/- 0.001mm is achievable but may limit supplier pool",
      suggestion: "Consider cost-benefit analysis if tolerance could be relaxed to +/- 0.002mm"
    },
    {
      severity: "warning",
      category: "Testing Requirements",
      description: "No vibration or noise testing specified for bearings",
      suggestion: "Add dynamic performance testing requirements for automotive applications"
    }
  ],
  compliant_standards: ["ISO 9001", "IATF 16949", "ISO 492", "ISO 1101", "ASTM E384"],
  missing_standards: ["ISO 15243 (Rolling bearing damage and failures)", "SAE J1739 (Potential Failure Mode and Effects Analysis)"],
  improvement_recommendations: [
    "Specify lubrication requirements or dry bearing application",
    "Add environmental testing requirements (temperature range, humidity)",
    "Include packaging standards reference (e.g., ISO 16106)",
    "Require PPAP (Production Part Approval Process) documentation"
  ],
  feasibility_assessment: "Highly feasible for established precision bearing manufacturers. Lead suppliers should be able to meet all requirements. Estimated 8-12 week tooling and qualification period for new suppliers."
}

const SAMPLE_EVAL_RESPONSE: SupplierEvalResponse = {
  ranked_suppliers: [
    {
      rank: 1,
      supplier_name: "Supplier C - Premium Bearings Ltd",
      total_score: 91,
      score_breakdown: {
        price: 70,
        quality: 100,
        delivery: 100,
        technical: 95,
        experience: 100
      },
      pricing_summary: "$18/unit - Highest price but includes premium certifications and fastest delivery",
      strengths: [
        "ISO 9001 + TS16949 certified",
        "Fastest lead time: 3 weeks",
        "20+ years automotive bearing experience",
        "In-house CMM and metallurgical lab",
        "PPAP Level 3 capability"
      ],
      weaknesses: [
        "20% price premium over competitors",
        "Single manufacturing location (supply chain risk)"
      ],
      compliance_status: "compliant"
    },
    {
      rank: 2,
      supplier_name: "Supplier D - Reliable Components Inc",
      total_score: 88,
      score_breakdown: {
        price: 85,
        quality: 90,
        delivery: 85,
        technical: 90,
        experience: 90
      },
      pricing_summary: "$14/unit - Mid-range pricing with strong quality track record",
      strengths: [
        "ISO 9001 certified",
        "Good lead time: 5 weeks",
        "12 years bearing manufacturing experience",
        "Multiple production facilities",
        "Strong financial stability"
      ],
      weaknesses: [
        "No TS16949 certification (in progress)",
        "Limited automotive sector exposure"
      ],
      compliance_status: "compliant"
    },
    {
      rank: 3,
      supplier_name: "Supplier A - Precision Parts Co",
      total_score: 86,
      score_breakdown: {
        price: 83,
        quality: 90,
        delivery: 80,
        technical: 85,
        experience: 90
      },
      pricing_summary: "$15/unit - Balanced offering with good experience",
      strengths: [
        "ISO 9001 certified",
        "15 years industry experience",
        "4-week lead time",
        "Competitive pricing"
      ],
      weaknesses: [
        "No advanced automotive certifications",
        "Limited capacity for volume increases"
      ],
      compliance_status: "compliant"
    },
    {
      rank: 4,
      supplier_name: "Supplier B - Economy Bearings",
      total_score: 80,
      score_breakdown: {
        price: 100,
        quality: 90,
        delivery: 60,
        technical: 80,
        experience: 80
      },
      pricing_summary: "$12/unit - Lowest price but slower delivery",
      strengths: [
        "Best price point",
        "ISO 9001 certified",
        "8 years manufacturing experience"
      ],
      weaknesses: [
        "Slowest lead time: 6 weeks",
        "Limited automotive experience",
        "No TS16949 certification",
        "Longer payment terms required"
      ],
      compliance_status: "compliant"
    }
  ],
  sensitivity_analysis: {
    price_weight_impact: "If price weight increases to 40%, Supplier B would move to rank 2, overtaking Supplier A and D. However, Supplier C maintains rank 1 due to superior quality and delivery scores.",
    quality_weight_impact: "If quality weight increases to 40%, Supplier C's lead widens significantly. Gap between rank 1 and rank 2 increases from 3 points to 8 points.",
    key_trade_offs: [
      "Supplier C: Pay 50% premium over cheapest option for best quality, fastest delivery, and lowest risk",
      "Supplier D: Pay 17% premium for balanced risk/reward with multi-site capability",
      "Supplier A: Middle ground option - 25% premium over cheapest with proven experience",
      "Supplier B: Save 33% vs. premium option but accept 100% longer lead time and higher supply risk"
    ]
  },
  recommendations: [
    "Recommend Supplier C if quality assurance and supply chain continuity are critical success factors",
    "Supplier D is strong alternative with better geographic diversification and competitive pricing",
    "Consider dual-sourcing strategy: Supplier C (70% volume) + Supplier D (30% volume) to balance cost and risk",
    "Avoid Supplier B unless price is absolute top priority and extended lead times are acceptable"
  ],
  missing_information: []
}

const SAMPLE_GOVERNANCE_RESPONSE: GovernanceResponse = {
  award_documentation: {
    executive_summary: "Award granted to Supplier C - Premium Bearings Ltd for precision automotive bearing supply contract valued at $1,080,000 annually. Selection based on superior quality certifications (ISO 9001 + TS16949), fastest delivery capability (3 weeks), and extensive automotive sector experience (20+ years). While pricing represents a premium position, the risk-adjusted value strongly supports this decision for critical production components.",
    selected_supplier: "Supplier C - Premium Bearings Ltd",
    award_justification: "Supplier C represents the optimal choice for this critical automotive component sourcing event. The supplier's TS16949 certification directly aligns with automotive quality standards, their 3-week lead time provides significant supply chain flexibility, and their 20+ years of bearing manufacturing experience demonstrates proven capability. The 20% price premium is justified by: (1) reduced quality risk through superior certifications, (2) faster time-to-market through expedited delivery, (3) lower total cost of ownership through reduced defect rates and warranty claims, and (4) enhanced supply chain resilience through proven automotive supply chain integration.",
    evaluation_summary: "Four qualified suppliers submitted proposals. Evaluation utilized weighted criteria: Technical Compliance (30%), Supplier Certification & Experience (20%), Cost Competitiveness (20%), Quality Assurance (15%), and Delivery Lead Time (15%). Supplier C achieved the highest overall score (91/100), excelling in quality certifications (100/100), delivery performance (100/100), and industry experience (100/100). While price scored lower (70/100) due to premium positioning, the superior performance across critical operational criteria clearly justified selection. Evaluation committee unanimously recommended Supplier C.",
    compliance_checklist: [
      {
        requirement: "Supplier holds required ISO 9001 certification",
        status: "met",
        evidence: "Valid ISO 9001:2015 certificate verified, expires 2027-08-15"
      },
      {
        requirement: "Automotive quality standard (TS16949/IATF 16949)",
        status: "met",
        evidence: "IATF 16949:2016 certificate verified, expires 2026-11-30"
      },
      {
        requirement: "Competitive multi-supplier RFP process executed",
        status: "met",
        evidence: "RFP distributed to 8 suppliers, 4 qualified bids received and evaluated"
      },
      {
        requirement: "Conflict of interest declarations obtained",
        status: "met",
        evidence: "All evaluation committee members signed conflict of interest disclosure forms on 2026-01-10"
      },
      {
        requirement: "Financial stability verified",
        status: "met",
        evidence: "D&B credit report reviewed, financial statements analyzed, rating: Low Risk"
      },
      {
        requirement: "Technical specification validation completed",
        status: "met",
        evidence: "Technical Validator Agent reviewed specifications, validation report dated 2026-01-12"
      },
      {
        requirement: "Procurement committee approval",
        status: "met",
        evidence: "Formal approval granted by Procurement Committee on 2026-01-15, meeting minutes ref: PC-2026-003"
      },
      {
        requirement: "Legal contract review",
        status: "met",
        evidence: "Legal department approved standard terms, contract template ref: CT-AUTO-2026-v2.1"
      }
    ],
    risk_assessment: "Primary risk: 20% price premium impacts budget. Mitigation: Premium justified through TCO analysis showing 15% reduction in quality-related costs and 30% reduction in supply disruption risk. Secondary risk: Single manufacturing location creates geographic concentration. Mitigation: Supplier maintains 8-week safety stock and has documented business continuity plan. Tertiary risk: Volume scalability for potential 50% demand increase. Mitigation: Supplier confirmed capacity for up to 8,000 units/month with 12-week lead time for capacity expansion. Overall risk rating: Low-Medium, well-managed through contractual SLAs and performance monitoring.",
    contract_value: "$1,080,000 per annum (60,000 units @ $18/unit)",
    award_date: "2026-01-17"
  },
  institutional_learnings: {
    category: "Precision Automotive Components - Bearings",
    key_insights: [
      "Quality certifications (TS16949) are critical differentiators in automotive precision component sourcing",
      "Lead time flexibility provides significant competitive advantage in automotive supply chains",
      "Total Cost of Ownership analysis reveals that premium pricing can deliver superior value through defect reduction",
      "Established automotive supplier relationships reduce qualification and integration timelines by 40-60%",
      "Multi-facility suppliers offer better risk mitigation for critical components"
    ],
    best_practices: [
      "Weight quality and delivery criteria heavily (>50% combined) for automotive safety-critical components",
      "Require TS16949/IATF 16949 certification as mandatory for automotive applications",
      "Include PPAP documentation requirements in RFP technical specifications",
      "Request capacity scalability commitments (e.g., +50% volume) in supplier proposals",
      "Conduct financial stability verification for suppliers of critical components",
      "Document price premium justifications through TCO analysis for audit readiness",
      "Establish multi-supplier strategies for volumes >$500K annually to reduce concentration risk"
    ],
    lessons_learned: [
      "Initial focus on lowest price delayed supplier selection by 2 weeks - should prioritize value over cost alone",
      "Should have required site visit for top 2 suppliers to validate manufacturing capabilities",
      "Tolerance specifications (+/- 0.001mm) limited supplier pool - cost-benefit analysis should precede tight tolerances",
      "RFP timeline of 30 days was tight for qualified suppliers - recommend 45-60 days for technical RFPs",
      "Evaluation scoring initially weighted price at 35% - adjusted to 20% after recognizing quality criticality"
    ],
    recommended_improvements: [
      "Develop standardized TCO calculator for automotive component sourcing events",
      "Create pre-qualified supplier database for common automotive components to accelerate sourcing",
      "Implement mandatory site visits for all awards >$750K annually",
      "Establish dual-sourcing policy for single-source suppliers on critical components",
      "Build heat treatment and metallurgical testing requirements into standard bearing specifications",
      "Create automotive quality certification requirements matrix for different component categories",
      "Develop supplier capacity verification checklist to assess scalability during evaluation"
    ]
  },
  notification_status: "sent",
  audit_trail_complete: true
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

interface SubmissionInstructions {
  portal_url: string
  email_fallback: string
  required_documents: string[]
  accepted_formats: string[]
  contact_person: string
  contact_email: string
  contact_phone: string
}

interface RFPDocument {
  executive_summary: string
  scope_of_work: string
  technical_specifications: string
  pricing_table: PricingTableItem[]
  evaluation_criteria: EvaluationCriterion[]
  terms_and_conditions: string
  submission_deadline: string
  submission_instructions?: SubmissionInstructions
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

  // Sample data state - track which data is sample vs real
  const [usingSampleData, setUsingSampleData] = useState(false)

  // RFP publication state
  const [rfpPublished, setRfpPublished] = useState(false)
  const [showPublishSuccess, setShowPublishSuccess] = useState(false)
  const [copiedPortalUrl, setCopiedPortalUrl] = useState(false)

  // ============= SAMPLE DATA HANDLERS =============

  const handleLoadSampleIntent = () => {
    setIntakeResponse(SAMPLE_INTENT_RESPONSE)
    setUsingSampleData(true)

    // Add chat messages to show the sample interaction
    setChatMessages([
      {
        role: 'assistant',
        content: "Hello! I'm here to help structure your sourcing requirements. Please describe what you need to source.",
        timestamp: new Date(Date.now() - 120000)
      },
      {
        role: 'user',
        content: "Precision bearings for automotive production line, 5000 units/month, ISO 9001 required, tolerance +/- 0.001mm",
        timestamp: new Date(Date.now() - 60000)
      },
      {
        role: 'assistant',
        content: `Great! I've captured all the requirements. Your sourcing intent is ${SAMPLE_INTENT_RESPONSE.completeness_score}% complete.\n\nCategory: ${SAMPLE_INTENT_RESPONSE.structured_intent.sourcing_category}\nComponents: ${SAMPLE_INTENT_RESPONSE.structured_intent.parts_components.map(p => `${p.name} (${p.quantity} ${p.unit})`).join(', ')}\n\nReady to generate the RFP!`,
        timestamp: new Date()
      }
    ])

    // Update active event
    if (activeEvent) {
      const updated = {
        ...activeEvent,
        completenessScore: SAMPLE_INTENT_RESPONSE.completeness_score,
        structuredIntent: SAMPLE_INTENT_RESPONSE.structured_intent,
        updatedAt: new Date()
      }
      setActiveEvent(updated)
      setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
    }
  }

  const handleLoadSampleRFP = () => {
    setRfpResponse(SAMPLE_RFP_RESPONSE)
    setValidationResponse(SAMPLE_VALIDATION_RESPONSE)
    setUsingSampleData(true)

    // Update event
    if (activeEvent) {
      const updated = {
        ...activeEvent,
        status: 'rfp_review' as const,
        currentStage: 2,
        rfpDocument: SAMPLE_RFP_RESPONSE.rfp_document,
        validationResults: SAMPLE_VALIDATION_RESPONSE,
        updatedAt: new Date()
      }
      setActiveEvent(updated)
      setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
      setCurrentScreen('rfp_review')
    }
  }

  const handleLoadSampleBids = () => {
    setEvalResponse(SAMPLE_EVAL_RESPONSE)
    setUsingSampleData(true)

    // Pre-select the top-ranked supplier
    setSelectedSupplier(SAMPLE_EVAL_RESPONSE.ranked_suppliers[0].supplier_name)

    if (activeEvent) {
      const updated = {
        ...activeEvent,
        status: 'evaluation' as const,
        currentStage: 4,
        supplierRankings: SAMPLE_EVAL_RESPONSE.ranked_suppliers,
        updatedAt: new Date()
      }
      setActiveEvent(updated)
      setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
    }
  }

  const handleLoadSampleAward = () => {
    setGovernanceResponse(SAMPLE_GOVERNANCE_RESPONSE)
    setUsingSampleData(true)

    if (activeEvent) {
      const updated = {
        ...activeEvent,
        status: 'awarded' as const,
        currentStage: 5,
        awardPackage: SAMPLE_GOVERNANCE_RESPONSE,
        updatedAt: new Date()
      }
      setActiveEvent(updated)
      setEvents(prev => prev.map(e => e.id === updated.id ? updated : e))
      setCurrentScreen('award_package')
    }
  }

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

    setRfpPublished(true)
    setShowPublishSuccess(true)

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

  const handleCopyPortalUrl = () => {
    const portalUrl = rfpResponse?.rfp_document.submission_instructions?.portal_url || ''
    navigator.clipboard.writeText(portalUrl)
    setCopiedPortalUrl(true)
    setTimeout(() => setCopiedPortalUrl(false), 2000)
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
        {events.length === 0 && (
          <Card className="border-teal-200 bg-gradient-to-r from-teal-50 to-blue-50 mb-6">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Quick Start: Try Sample Data
                  </h3>
                  <p className="text-sm text-gray-700 mb-4">
                    Create a new sourcing event and use the <strong>Load Sample Data</strong> buttons at each stage to quickly explore the complete RFP workflow without waiting for AI agent responses. Perfect for testing and demonstrations!
                  </p>
                  <div className="flex items-center gap-2 text-sm text-teal-700">
                    <CheckCircle className="h-4 w-4" />
                    <span>Instant workflow progression</span>
                    <Separator orientation="vertical" className="h-4 bg-teal-300" />
                    <CheckCircle className="h-4 w-4" />
                    <span>Realistic automotive bearing scenario</span>
                    <Separator orientation="vertical" className="h-4 bg-teal-300" />
                    <CheckCircle className="h-4 w-4" />
                    <span>4 supplier bids included</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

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
                  <div className="flex items-center gap-3">
                    {!intakeResponse && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleLoadSampleIntent}
                        className="text-teal-600 border-teal-300 hover:bg-teal-50"
                      >
                        <Zap className="h-4 w-4 mr-1" />
                        Load Sample Requirements
                      </Button>
                    )}
                    {intakeResponse && (
                      <div className="flex items-center gap-2 bg-teal-50 px-3 py-1 rounded-full">
                        <Target className="h-4 w-4 text-teal-600" />
                        <span className="text-sm font-medium text-teal-700">
                          {intakeResponse.completeness_score}% Complete
                        </span>
                        {usingSampleData && (
                          <Badge variant="outline" className="ml-2 bg-amber-50 text-amber-700 border-amber-300">
                            Sample Data
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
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
        {!rfpResponse && (
          <Card className="border-teal-200 bg-teal-50 mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-teal-900 mb-1">No RFP Document Yet</h3>
                  <p className="text-sm text-teal-700">Load sample data to quickly see the complete RFP workflow.</p>
                </div>
                <Button
                  onClick={handleLoadSampleRFP}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Load Sample RFP
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {rfpResponse?.rfp_document.submission_instructions && (
              <Card className="border-2 border-teal-600 bg-gradient-to-r from-teal-50 to-blue-50">
                <CardHeader className="border-b border-teal-200 bg-white/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center">
                      <Upload className="h-5 w-5 text-white" />
                    </div>
                    <CardTitle className="text-xl text-gray-900">Supplier Submission Instructions</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-lg border border-teal-200">
                      <div className="flex items-center gap-2 mb-3">
                        <ExternalLink className="h-5 w-5 text-teal-600" />
                        <span className="font-semibold text-gray-900">Portal Submission</span>
                      </div>
                      <p className="text-sm text-gray-700 mb-3 break-all">
                        {rfpResponse.rfp_document.submission_instructions.portal_url}
                      </p>
                      <Button
                        onClick={handleCopyPortalUrl}
                        variant="outline"
                        size="sm"
                        className="w-full text-teal-600 border-teal-300 hover:bg-teal-50"
                      >
                        {copiedPortalUrl ? (
                          <>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy Portal Link
                          </>
                        )}
                      </Button>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-teal-200">
                      <div className="flex items-center gap-2 mb-3">
                        <Mail className="h-5 w-5 text-teal-600" />
                        <span className="font-semibold text-gray-900">Email Alternative</span>
                      </div>
                      <p className="text-sm text-gray-700 mb-1">
                        {rfpResponse.rfp_document.submission_instructions.email_fallback}
                      </p>
                      <p className="text-xs text-gray-500">For technical issues with portal</p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg border border-teal-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="h-5 w-5 text-teal-600" />
                      <span className="font-semibold text-gray-900">Submission Deadline</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {new Date(rfpResponse.rfp_document.submission_deadline).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZoneName: 'short'
                      })}
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-lg border border-teal-200">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="h-5 w-5 text-teal-600" />
                      <span className="font-semibold text-gray-900">Required Documents</span>
                    </div>
                    <ul className="space-y-2">
                      {rfpResponse.rfp_document.submission_instructions.required_documents.map((doc, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                          <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs text-gray-600">
                        <strong>Accepted Formats:</strong> {rfpResponse.rfp_document.submission_instructions.accepted_formats.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg border border-teal-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Info className="h-5 w-5 text-teal-600" />
                      <span className="font-semibold text-gray-900">Questions & Support</span>
                    </div>
                    <div className="space-y-2 text-sm text-gray-700">
                      <div className="flex items-start gap-2">
                        <UserCircle className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div>
                          <div className="font-medium">{rfpResponse.rfp_document.submission_instructions.contact_person}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mail className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div>{rfpResponse.rfp_document.submission_instructions.contact_email}</div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div>{rfpResponse.rfp_document.submission_instructions.contact_phone}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {rfpResponse && (
              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-teal-600" />
                      <CardTitle className="text-xl text-gray-900">RFP Document</CardTitle>
                      {usingSampleData && (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                          Sample Data
                        </Badge>
                      )}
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
                      <>
                        <Button
                          onClick={handleApproveRFP}
                          className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve & Publish RFP
                        </Button>
                        {showPublishSuccess && rfpResponse?.rfp_document.submission_instructions && (
                          <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                            <div className="flex items-center gap-2 mb-3">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              <span className="font-semibold text-green-900">RFP Published Successfully</span>
                            </div>
                            <div className="space-y-2 text-sm text-green-800">
                              <p>
                                <strong>Suppliers can submit bids at:</strong>
                              </p>
                              <p className="font-mono text-xs bg-white p-2 rounded border border-green-200 break-all">
                                {rfpResponse.rfp_document.submission_instructions.portal_url}
                              </p>
                              <p>
                                <strong>Submission deadline:</strong>{' '}
                                {new Date(rfpResponse.rfp_document.submission_deadline).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                              <div className="flex gap-2 mt-3">
                                <Button
                                  onClick={handleCopyPortalUrl}
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 text-green-700 border-green-300 hover:bg-green-100"
                                >
                                  {copiedPortalUrl ? (
                                    <>
                                      <CheckCircle className="mr-2 h-4 w-4" />
                                      Copied!
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="mr-2 h-4 w-4" />
                                      Copy Link
                                    </>
                                  )}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 text-green-700 border-green-300 hover:bg-green-100"
                                >
                                  <Mail className="mr-2 h-4 w-4" />
                                  Send Notifications
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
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
        {rfpPublished && rfpResponse?.rfp_document.submission_instructions && (
          <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-teal-50 mb-6">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Info className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1 space-y-2">
                  <p className="font-semibold text-gray-900">
                    RFP published on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                  <p className="text-sm text-gray-700">
                    Suppliers can submit bids via the{' '}
                    <a
                      href={rfpResponse.rfp_document.submission_instructions.portal_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline font-medium"
                    >
                      procurement portal
                    </a>
                    {' '}or by email to{' '}
                    <span className="font-medium">{rfpResponse.rfp_document.submission_instructions.email_fallback}</span>.
                    Upload received bids below or they will appear automatically if submitted through the portal.
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-gray-700">
                      <Calendar className="h-4 w-4 text-teal-600" />
                      <span>
                        Deadline:{' '}
                        <strong>
                          {new Date(rfpResponse.rfp_document.submission_deadline).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </strong>
                      </span>
                    </div>
                    <Button
                      onClick={handleCopyPortalUrl}
                      variant="outline"
                      size="sm"
                      className="text-blue-600 border-blue-300 hover:bg-blue-100"
                    >
                      {copiedPortalUrl ? (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          Copy Portal Link
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-gray-200">
              <CardHeader className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Upload className="h-5 w-5 text-teal-600" />
                    <CardTitle className="text-xl text-gray-900">Bid Input</CardTitle>
                    {usingSampleData && (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                        Sample Data
                      </Badge>
                    )}
                  </div>
                  {!evalResponse && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleLoadSampleBids}
                      className="text-teal-600 border-teal-300 hover:bg-teal-50"
                    >
                      <Zap className="h-4 w-4 mr-1" />
                      Load Sample Bids
                    </Button>
                  )}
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
                      {usingSampleData && (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                          Sample Data
                        </Badge>
                      )}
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
        {!governanceResponse && (
          <Card className="border-teal-200 bg-teal-50 mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-teal-900 mb-1">No Award Documentation Yet</h3>
                  <p className="text-sm text-teal-700">Load sample data to see complete award package and institutional learnings.</p>
                </div>
                <Button
                  onClick={handleLoadSampleAward}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Load Sample Award Package
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {governanceResponse && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-gray-200">
                <CardHeader className="border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5 text-teal-600" />
                      <CardTitle className="text-xl text-gray-900">Award Documentation</CardTitle>
                      {usingSampleData && (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                          Sample Data
                        </Badge>
                      )}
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
