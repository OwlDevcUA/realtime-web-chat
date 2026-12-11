'use client';

import type React from "react";
import type { Message } from "@/types/Message";
import classNames from "classnames";
import './MessageList.scss';
import { useAppSelector } from "@/hooks/hooks";
import Image from "next/image";
import menu from "../../assets/icons/menu.png"

type Props = {
  messages: Message[];
  onClick: (isMobile: boolean) => void;
}

export const MessageList: React.FC<Props> = ({ messages, onClick }) => {
  const { user } = useAppSelector((state) => state.user);
  
  return (
    <div className="messageList">
      <button
          type="button"
          onClick={() => onClick(true)}
          className="messageList__menuBtn"
        >
          <Image className="messageList__menuImg" src={menu} alt="" />
        </button>
      <ul className="messageList__list">
        {messages.map(message => (
          <li className={classNames('messageList__message', {
            'messageList__messageLeft': message.User?.id !== user?.id
          })} key={message.id}>
            <h2 className="messageList__username">{message.User?.username}</h2>
            <p className="messageList__text">{message.text}</p>
            <p className="messageList__time">{message.time.toString()}</p>
          </li>
        ))}
      </ul>
   </div>
  )
}
