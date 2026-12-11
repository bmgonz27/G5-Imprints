import { products } from '../../lib/registry.js';

export function onRequestGet() {
  return Response.json(Object.keys(products));
}
