import { useNavigate } from 'react-router-dom';
import LiveMapView from '../components/LiveMapView';

export default function MapPage({
  letters,
  selectedLocation,
  onChooseLocation,
  onSelectLetter,
}) {
  const navigate = useNavigate();

  return (
    <LiveMapView
      letters={letters}
      selectedLocation={selectedLocation}
      onChooseLocation={onChooseLocation}
      onSelectLetter={onSelectLetter}
      onOpenCompose={() => navigate('/create')}
      onCreateAtSelectedLocation={() => navigate('/create')}
    />
  );
}
