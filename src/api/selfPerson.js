import client from './client';

export async function getSelfPerson() {
  // Fetch first page and find is_self
  const res = await client.get('/persons/page/1');
  const people = res?.data?.data?.persons || [];
  return people.find((p) => p.is_self);
}
