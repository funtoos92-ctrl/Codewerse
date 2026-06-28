import React from 'react';
import TrophyRoom3D from '../three/TrophyRoom3D';

const BadgeShowcase = ({ badges = [] }) => {
  return <TrophyRoom3D badges={badges} />;
};

export default BadgeShowcase;
