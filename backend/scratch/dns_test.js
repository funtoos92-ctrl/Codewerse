import dns from 'dns';

dns.setServers(['8.8.8.8']);

dns.resolveSrv('_mongodb._tcp.codementor.okzljqn.mongodb.net', (err, addresses) => {
  if (err) {
    console.error('DNS Error:', err);
  } else {
    console.log('Addresses:', addresses);
  }
});
