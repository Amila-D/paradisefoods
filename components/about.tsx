"use client"

import { Card } from "@/components/ui/card"
import { Mail, Heart } from "lucide-react"

export function About() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">About</h2>

      <Card className="p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">Welcome to Paradise Foods Inventory Manager</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            A custom-built application designed to streamline stock control, manage orders, and simplify daily
            operations for Paradise Foods. This application was developed specifically for Paradise Foods by Amila
            Dhananjaya and Achala Dhananjaya, with the goal of providing a free, efficient, and user-friendly tool to
            support the business's growth and success.
          </p>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">Our Mission</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We believe that effective inventory management is the cornerstone of a smooth-running food business, and we
            are committed to providing a solution that is tailored to the unique needs of Paradise Foods.
          </p>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Development & Contact
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            This is a bespoke software project. For any queries, feedback, or technical support regarding this
            application, please contact the development team:
          </p>
          <div className="space-y-2 ml-4">
            <p className="text-sm">
              <span className="font-semibold text-foreground">Amila Dhananjaya</span>
              <br />
              <a href="mailto:Dananjaya.ad@gmail.com" className="text-blue-500 hover:text-blue-600 text-sm break-all">
                Dananjaya.ad@gmail.com
              </a>
            </p>
            <p className="text-sm">
              <span className="font-semibold text-foreground">Achala Dhananjaya</span>
              <br />
              <a
                href="mailto:achaladananjaya17@gmail.com"
                className="text-blue-500 hover:text-blue-600 text-sm break-all"
              >
                achaladananjaya17@gmail.com
              </a>
            </p>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Disclaimer
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Paradise Foods Inventory Manager is a proprietary application developed for the exclusive use of Paradise
            Foods. All features and data are managed for and by the business.
          </p>
        </div>
      </Card>
    </div>
  )
}
