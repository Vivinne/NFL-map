import { feature, mesh } from "topojson-client";
import type { FeatureCollection, MultiLineString } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import statesTopology from "us-atlas/states-10m.json";

/** FIPS codes outside the lower 48 states (and DC). */
const OUTSIDE_LOWER_48 = new Set(["02", "15", "60", "66", "69", "72", "78"]);

const topology = statesTopology as unknown as Topology<{ states: GeometryCollection }>;
const lower48Geometries: GeometryCollection = {
  type: "GeometryCollection",
  geometries: topology.objects.states.geometries.filter((g) => !OUTSIDE_LOWER_48.has(String(g.id))),
};

/** D3: shapes of the lower 48 states (us-atlas, public domain US Census data). */
export const lower48 = feature(topology, lower48Geometries) as FeatureCollection;

/** Shared borders between states, drawn as thin lines. */
export const stateBorders = mesh(topology, lower48Geometries, (a, b) => a !== b) as MultiLineString;
