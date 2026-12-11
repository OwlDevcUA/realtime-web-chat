'use client';

import { useEffect, useState } from "react"
import { RoomList } from "../Rooms/RoomList";
import { MessageList } from "../MessageList";
import { MessageForm } from "../MessageForm";
import { RoomCreateForm } from "../Rooms/RoomCreateForm";

import './Chat.scss';
import { useParams } from "next/navigation";
import { useMessages } from "@/hooks/useMessages";
import { useAppSelector } from "@/hooks/hooks";
import { DataLoader } from "../DataLoader/DataLoader";



export const Chat = () => {
  const { user } = useAppSelector((state) => state.user);
  
  const params = useParams();
  const roomId = params?.roomId as string | undefined;

  const [roomCreateIsOpen, setRoomCreateIsOpen] = useState(false)
  const [windowSize, setWindowSize] = useState(window.innerWidth);
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { messages, saveData } = useMessages(roomId, user !== null);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [])

  useEffect(() => {
    if (windowSize < 639) {
      setIsMobile(true)
    } else {
      setIsMobile(false);
    }
  })

  return (
    <div className="chat">
      <DataLoader onData={saveData} roomId={roomId} />
      {roomCreateIsOpen && (
        <RoomCreateForm
          onClose={setRoomCreateIsOpen}
        />
      )}


  {(!isMobile || isMobileMenuOpen) && (
  <RoomList onOpen={setRoomCreateIsOpen} onClick={setIsMobileMenuOpen}/>
  )}


      {(!isMobile || !isMobileMenuOpen) && (
        <div className="chat__main">
          <MessageList messages={messages} onClick={setIsMobileMenuOpen} />
        <MessageForm
          roomId={roomId}
          onSet={saveData}
        />
      </div>
  )}
    </div>
  )
}
