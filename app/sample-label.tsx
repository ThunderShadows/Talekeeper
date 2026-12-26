export function SampleLabel({ full = false }: { full?: boolean }) {
  return <p className="label">Sample story · <span lang="hi">नमूना कहानी</span>{full && " · Generated with Sarvam"}</p>;
}
