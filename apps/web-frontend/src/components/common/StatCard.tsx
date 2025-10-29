import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'
import { Card } from '../ui/card'

interface StatCardProps {
  title: string
  value: number
  description: string
  icon: LucideIcon
  iconColor: string
}

export function StatCard({ title, value, description, icon: Icon, iconColor }: StatCardProps) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="p-4 transition-shadow hover:shadow-md sm:p-6">
        <div className="mb-4 flex items-start justify-between">
          <h3 className="text-gray-700">{title}</h3>
          <div className={`rounded-lg p-2 ${iconColor}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </Card>
    </motion.div>
  )
}
