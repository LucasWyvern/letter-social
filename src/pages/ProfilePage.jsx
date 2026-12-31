import ProfileView from '../components/ProfileView';

export default function ProfilePage({
  user,
  letters,
  followingHandles,
  followerHandles,
  allProfiles,
  feedColumns,
  containerPadding,
  onSelectLetter,
  onOpenProfile,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShareLetter,
  onEditLetter,
  onDeleteLetter,
  onOpenEditProfile,
}) {
  return (
    <ProfileView
      profileUser={user}
      currentUser={user}
      isOwnProfile
      isFollowingProfile={false}
      letters={letters}
      followingHandles={followingHandles}
      followerHandles={followerHandles}
      allProfiles={allProfiles}
      numColumns={feedColumns}
      horizontalPadding={containerPadding}
      onSelectLetter={onSelectLetter}
      onOpenProfile={onOpenProfile}
      onToggleLike={onToggleLike}
      onToggleSave={onToggleSave}
      onToggleFollow={onToggleFollow}
      onShareLetter={onShareLetter}
      onEditLetter={onEditLetter}
      onDeleteLetter={onDeleteLetter}
      onEditProfile={onOpenEditProfile}
    />
  );
}
