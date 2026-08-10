import { LibraryPane } from './LibraryPane'
import { PlannedPane } from './PlannedPane'

export function PlannerView() {
  return (
    <div className="planner-view">
      <LibraryPane />
      <PlannedPane />
    </div>
  )
}
