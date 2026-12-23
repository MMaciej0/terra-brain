export function Greeting({ name }: { name: string | null }) {
  return (
    <div>
      <h1 className="text-[clamp(30px,3vw,40px)] leading-tight font-bold tracking-[-0.5px]">
        {name ? `Hi, ${name}` : 'Hi there'}
      </h1>
      <p className="mt-1 text-muted-foreground">Crested gecko terrarium</p>
    </div>
  );
}
