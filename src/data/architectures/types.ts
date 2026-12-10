/** What a box in a diagram represents; sets its color and tag. */
export type NodeKind =
  | 'user' | 'edge' | 'network' | 'compute' | 'container' | 'function'
  | 'data' | 'cache' | 'queue' | 'storage' | 'ai' | 'security' | 'ops' | 'external';

/**
 * [id, label, kind, optional second line, optional service icon]: the icon is a
 * service name from the cloud catalog (src/data/cloud/icons.ts), used by cloud-specific diagrams.
 */
export type DiagramNode = [string, string, NodeKind, string?, string?];
/** [column title, ...nodes]: columns are drawn left to right. */
export type DiagramColumn = [string, ...DiagramNode[]];
/**
 * [from id, to id, label, step]: an arrow. `step` (1, 2, …) ties it to the
 * numbered request flow; 0 means not part of it. A label starting with '~'
 * draws a dashed arrow (asynchronous or background traffic).
 */
export type DiagramEdge = [string, string, string, number];

export interface Diagram {
  cols: DiagramColumn[];
  edges: DiagramEdge[];
}

export type CloudKey = 'aws' | 'azure' | 'gcp';

/** The same architecture built from one cloud's services: its own diagram and flow. */
export interface CloudVariant {
  diagram: Diagram;
  /** Step N matches arrows marked N in this diagram. */
  flow: string[];
}

/** [component, its job, AWS, Azure, Google Cloud]: '' when not applicable. */
export type Component = [string, string, string, string, string];

export interface Architecture {
  slug: string;
  name: string;
  /** One line for cards. */
  tagline: string;
  /** A short paragraph: what it is and the idea behind it. */
  overview: string;
  diagram: Diagram;
  /** How a request or piece of data moves through it; step N matches arrows marked N. */
  flow: string[];
  components: Component[];
  useWhen: string[];
  avoidWhen: string[];
  pros: string[];
  cons: string[];
  /** Slugs of related architectures. */
  related: string[];
  /** Cloud-specific versions of the diagram (AWS, Azure, Google Cloud). */
  clouds?: Record<CloudKey, CloudVariant>;
}

export interface ArchitectureCategory {
  slug: string;
  label: string;
  intro: string;
  items: Architecture[];
}
