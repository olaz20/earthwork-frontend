import EmptyState from './EmptyState'

export default function ComingSoon({ title }) {
  return (
    <EmptyState
      icon="construction"
      title={`${title} is not built yet`}
      message="This screen will be implemented from its own design."
    />
  )
}
