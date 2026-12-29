import cci from "../assets/clients/cci.png";
import dipar from "../assets/clients/dipar.png";
import expro from "../assets/clients/expro.png";
import halliburton from "../assets/clients/halliburton.png";
import prodeng from "../assets/clients/prodeng.png";
import slGroup from "../assets/clients/sl-group.png";
import tecnagen from "../assets/clients/tecnagen.png";
import terra from "../assets/clients/terra.png";
import tgs from "../assets/clients/tgs.png";
import treater from "../assets/clients/treater.png";
import tsb from "../assets/clients/tsb.png";

export type Client = { name: string; logo?: string };

/** Solo clientes directos. Las operadoras a las que se llega a través de ellos no van acá. */
export const CLIENTS: Client[] = [
  { name: "TGS", logo: tgs },
  { name: "Expro", logo: expro },
  { name: "Halliburton", logo: halliburton },
  { name: "Treater", logo: treater },
  { name: "ProdEng", logo: prodeng },
  { name: "SL Group", logo: slGroup },
  { name: "TSB", logo: tsb },
  { name: "Tecnagent", logo: tecnagen },
  { name: "Ingeniería Terra", logo: terra },
  { name: "DIPAR", logo: dipar },
  { name: "CCI Oil Services", logo: cci },
  { name: "Marbar" },
  { name: "Rakiduamn" },
  { name: "OPS" },
  { name: "Hidrofrac" },
];
