export function StatusBar() {
  return (
    <footer className="col-span-3 hidden items-center gap-2 border-t border-border bg-surface-secondary px-4 text-[11.5px] font-medium whitespace-nowrap text-text-faint md:flex">
      <span className="size-[7px] rounded-full bg-text-faint" />
      Só neste aparelho
      <span className="ml-auto">⌘K buscar</span>
    </footer>
  )
}
