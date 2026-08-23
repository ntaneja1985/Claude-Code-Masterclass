// preview page for newly created UI components

import Skeleton from "@/components/Skeleton"
import Avatar from "@/components/Avatar"

export default function PreviewPage() {
  return (
    <div className="page-content">
      <h2 className="mt-8">Avatar</h2>
      <div className="flex gap-4 mt-6">
        <Avatar name="john" />
        <Avatar name="Sarah" />
        <Avatar name="JaneSmith" />
        <Avatar name="MaryAnnWilson" />
      </div>
      <h2>Preview</h2>
      <div className="grid grid-cols-2 gap-6 mt-6">
        <Skeleton />
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>

      
    </div>
  )
}
