export interface Transform {
  scale: number;
  x: number;
  y: number;
}

export interface SideConfig {
  base: string;
  mask: string;
  overlay: string;
  defaultTransform: Transform;
}

export interface Template {
  id: string;
  name: string;
  export: {
    width: number;
    height: number;
  };
  front: SideConfig;
  back: SideConfig;
}
